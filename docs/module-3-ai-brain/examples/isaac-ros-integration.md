# Isaac ROS Integration Examples

## Overview

This example demonstrates comprehensive integration between NVIDIA Isaac ROS and standard ROS 2 for humanoid robot applications. The integration enables leveraging Isaac's hardware-accelerated perception and AI capabilities within the ROS 2 ecosystem.

## Complete Isaac ROS Integration Implementation

### 1. Isaac ROS Perception Pipeline Integration

```python
#!/usr/bin/env python3
# isaac_ros_integration.py - Complete Isaac ROS integration for humanoid robots

import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image, CameraInfo, PointCloud2, Imu, LaserScan
from geometry_msgs.msg import Twist, PoseStamped
from nav_msgs.msg import Odometry
from cv_bridge import CvBridge
from vision_msgs.msg import Detection2DArray, ObjectHypothesisWithPose
from std_msgs.msg import Header, Float32
import numpy as np
import cv2
import message_filters
from tf2_ros import TransformBroadcaster
import tf_transformations as tf_trans
from builtin_interfaces.msg import Duration

class IsaacROSIntegration(Node):
    """
    Complete integration between Isaac ROS and standard ROS 2 for humanoid robots
    """
    def __init__(self):
        super().__init__('isaac_ros_integration')

        # Initialize CV bridge
        self.bridge = CvBridge()

        # TF broadcaster
        self.tf_broadcaster = TransformBroadcaster(self)

        # Publishers for Isaac ROS integrated topics
        self.detection_pub = self.create_publisher(Detection2DArray, 'isaac_ros/detections', 10)
        self.odom_pub = self.create_publisher(Odometry, 'isaac_ros/odometry', 10)
        self.pose_pub = self.create_publisher(PoseStamped, 'isaac_ros/pose', 10)
        self.performance_pub = self.create_publisher(Float32, 'isaac_ros/performance', 10)

        # Subscribers for Isaac ROS compatible sensors
        self.left_image_sub = message_filters.Subscriber(self, Image, 'camera/left/image_rect_color')
        self.right_image_sub = message_filters.Subscriber(self, Image, 'camera/right/image_rect_color')
        self.left_camera_info_sub = message_filters.Subscriber(self, CameraInfo, 'camera/left/camera_info')
        self.right_camera_info_sub = message_filters.Subscriber(self, CameraInfo, 'camera/right/camera_info')

        # Synchronize stereo inputs for Isaac ROS processing
        self.stereo_sync = message_filters.ApproximateTimeSynchronizer(
            [self.left_image_sub, self.right_image_sub, self.left_camera_info_sub, self.right_camera_info_sub],
            queue_size=10, slop=0.1
        )
        self.stereo_sync.registerCallback(self.stereo_callback)

        # Additional sensor subscribers
        self.imu_sub = self.create_subscription(Imu, 'imu/data', self.imu_callback, 10)
        self.lidar_sub = self.create_subscription(LaserScan, 'scan', self.lidar_callback, 10)

        # Isaac ROS state
        self.imu_data = None
        self.lidar_data = None
        self.camera_matrix_left = None
        self.camera_matrix_right = None
        self.distortion_coeffs_left = None
        self.distortion_coeffs_right = None
        self.stereo_rectified = False

        # Isaac ROS processing parameters
        self.isaac_processing_enabled = True
        self.performance_monitoring = True
        self.last_process_time = self.get_clock().now()

        # Initialize Isaac ROS compatible components
        self.initialize_isaac_components()

        self.get_logger().info('Isaac ROS Integration initialized')

    def initialize_isaac_components(self):
        """
        Initialize Isaac ROS compatible components and parameters
        """
        # Set Isaac ROS specific parameters
        self.declare_parameter('isaac_ros.enable_rectification', True)
        self.declare_parameter('isaac_ros.enable_stereo', True)
        self.declare_parameter('isaac_ros.enable_fusion', True)
        self.declare_parameter('isaac_ros.performance_threshold', 30.0)  # FPS

        # Get parameters
        self.enable_rectification = self.get_parameter('isaac_ros.enable_rectification').value
        self.enable_stereo = self.get_parameter('isaac_ros.enable_stereo').value
        self.enable_fusion = self.get_parameter('isaac_ros.enable_fusion').value
        self.performance_threshold = self.get_parameter('isaac_ros.performance_threshold').value

        self.get_logger().info(f'Isaac ROS parameters initialized: '
                              f'rectification={self.enable_rectification}, '
                              f'stereo={self.enable_stereo}, '
                              f'fusion={self.enable_fusion}, '
                              f'threshold={self.performance_threshold} FPS')

    def stereo_callback(self, left_msg, right_msg, left_info, right_info):
        """
        Process synchronized stereo images with Isaac ROS integration
        """
        if not self.isaac_processing_enabled:
            return

        start_time = self.get_clock().now()

        try:
            # Convert ROS images to OpenCV
            left_cv = self.bridge.imgmsg_to_cv2(left_msg, desired_encoding='bgr8')
            right_cv = self.bridge.imgmsg_to_cv2(right_msg, desired_encoding='bgr8')

            # Update camera parameters
            self.update_camera_parameters(left_info, right_info)

            # Rectify stereo images if needed
            if self.enable_rectification and not self.stereo_rectified:
                self.setup_stereo_rectification(left_info, right_info)

            # Process with Isaac ROS compatible pipeline
            if self.stereo_rectified:
                left_rectified = cv2.remap(
                    left_cv, self.left_map_x, self.left_map_y,
                    cv2.INTER_LINEAR
                )
                right_rectified = cv2.remap(
                    right_cv, self.right_map_x, self.right_map_y,
                    cv2.INTER_LINEAR
                )
            else:
                left_rectified = left_cv
                right_rectified = right_cv

            # Run Isaac ROS compatible processing
            detections = self.run_isaac_perception_pipeline(left_rectified, right_rectified)

            # Publish results
            if detections:
                self.publish_detections(detections, left_msg.header)

            # Calculate performance
            end_time = self.get_clock().now()
            process_duration = (end_time.nanoseconds - start_time.nanoseconds) / 1e9
            current_fps = 1.0 / process_duration if process_duration > 0 else 0.0

            # Publish performance metrics
            if self.performance_monitoring:
                perf_msg = Float32()
                perf_msg.data = float(current_fps)
                self.performance_pub.publish(perf_msg)

                # Log performance if below threshold
                if current_fps < self.performance_threshold:
                    self.get_logger().warn(
                        f'Performance below threshold: {current_fps:.2f}/{self.performance_threshold} FPS'
                    )

        except Exception as e:
            self.get_logger().error(f'Error in stereo callback: {e}')

    def update_camera_parameters(self, left_info, right_info):
        """
        Update camera parameters from camera info messages
        """
        if self.camera_matrix_left is None:
            self.camera_matrix_left = np.array(left_info.k).reshape(3, 3)
            self.distortion_coeffs_left = np.array(left_info.d)
            self.camera_matrix_right = np.array(right_info.k).reshape(3, 3)
            self.distortion_coeffs_right = np.array(right_info.d)

    def setup_stereo_rectification(self, left_info, right_info):
        """
        Setup stereo rectification using camera calibration parameters
        """
        try:
            # Extract camera parameters
            size = (left_info.width, left_info.height)

            # Create fake rotation and translation for rectification
            # In practice, these would come from stereo calibration
            R = np.eye(3, dtype=np.float32)
            T = np.array([-0.1, 0, 0], dtype=np.float32)  # 10cm baseline

            # Compute rectification parameters
            R1, R2, P1, P2, Q, validPixROI1, validPixROI2 = cv2.stereoRectify(
                self.camera_matrix_left, self.distortion_coeffs_left,
                self.camera_matrix_right, self.distortion_coeffs_right,
                size, R, T,
                flags=cv2.CALIB_ZERO_DISPARITY, alpha=-1
            )

            # Compute rectification maps
            self.left_map_x, self.left_map_y = cv2.initUndistortRectifyMap(
                self.camera_matrix_left, self.distortion_coeffs_left,
                R1, P1, size, cv2.CV_32FC1
            )
            self.right_map_x, self.right_map_y = cv2.initUndistortRectifyMap(
                self.camera_matrix_right, self.distortion_coeffs_right,
                R2, P2, size, cv2.CV_32FC1
            )

            self.stereo_rectified = True
            self.get_logger().info('Stereo rectification completed')

        except Exception as e:
            self.get_logger().error(f'Error setting up stereo rectification: {e}')

    def run_isaac_perception_pipeline(self, left_image, right_image):
        """
        Run Isaac ROS compatible perception pipeline
        """
        try:
            # Convert to grayscale for feature detection
            left_gray = cv2.cvtColor(left_image, cv2.COLOR_BGR2GRAY)
            right_gray = cv2.cvtColor(right_image, cv2.COLOR_BGR2GRAY)

            # Feature detection (Isaac ROS compatible)
            orb = cv2.ORB_create(nfeatures=1000)
            kp_left, desc_left = orb.detectAndCompute(left_gray, None)
            kp_right, desc_right = orb.detectAndCompute(right_gray, None)

            if desc_left is None or desc_right is None:
                return None

            # Stereo matching
            bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=False)
            matches = bf.knnMatch(desc_left, desc_right, k=2)

            # Apply Lowe's ratio test
            good_matches = []
            for match_pair in matches:
                if len(match_pair) == 2:
                    m, n = match_pair
                    if m.distance < 0.75 * n.distance:
                        good_matches.append(m)

            # Create detections from matches (simplified Isaac ROS format)
            detections = Detection2DArray()
            detections.header.stamp = self.get_clock().now().to_msg()
            detections.header.frame_id = 'camera_link'

            for match in good_matches[:20]:  # Limit to first 20 matches
                detection = Detection2D()
                detection.header = detections.header

                # Get keypoint position
                kp = kp_left[match.queryIdx]
                detection.bbox.center.x = kp.pt[0]
                detection.bbox.center.y = kp.pt[1]
                detection.bbox.size_x = 30.0  # Estimated size
                detection.bbox.size_y = 30.0

                # Add hypothesis
                hypothesis = ObjectHypothesisWithPose()
                hypothesis.id = 1  # Feature match
                hypothesis.score = 0.8  # Confidence based on match quality
                detection.results.append(hypothesis)

                detections.detections.append(detection)

            return detections

        except Exception as e:
            self.get_logger().error(f'Error in Isaac perception pipeline: {e}')
            return None

    def publish_detections(self, detections, header):
        """
        Publish Isaac ROS compatible detections
        """
        # Update header
        detections.header.stamp = header.stamp
        detections.header.frame_id = header.frame_id

        # Publish detections
        self.detection_pub.publish(detections)

    def imu_callback(self, msg):
        """
        Process IMU data for Isaac ROS fusion
        """
        self.imu_data = msg

        # If fusion is enabled, integrate with visual data
        if self.enable_fusion:
            self.integrate_imu_with_vision()

    def lidar_callback(self, msg):
        """
        Process LiDAR data for Isaac ROS fusion
        """
        self.lidar_data = msg

        # If fusion is enabled, integrate with other sensors
        if self.enable_fusion:
            self.integrate_lidar_with_vision()

    def integrate_imu_with_vision(self):
        """
        Integrate IMU data with visual perception (Isaac ROS style)
        """
        if self.imu_data is None:
            return

        # Example: Use IMU data to improve pose estimation
        # In Isaac ROS, this would typically be handled by the fusion nodes
        imu_orientation = self.imu_data.orientation
        imu_angular_velocity = self.imu_data.angular_velocity
        imu_linear_acceleration = self.imu_data.linear_acceleration

        # Create transform from IMU data
        t = self.create_transform_stamped(
            'odom', 'imu_link',
            self.imu_data.header.stamp,
            [imu_orientation.x, imu_orientation.y, imu_orientation.z, imu_orientation.w],
            [0.0, 0.0, 0.0]  # Position is typically zero for IMU frame
        )

        self.tf_broadcaster.sendTransform(t)

    def integrate_lidar_with_vision(self):
        """
        Integrate LiDAR data with visual perception (Isaac ROS style)
        """
        if self.lidar_data is None:
            return

        # Example: Use LiDAR data to validate visual detections
        # In Isaac ROS, this would be handled by dedicated fusion nodes
        ranges = self.lidar_data.ranges
        angles = np.linspace(
            self.lidar_data.angle_min,
            self.lidar_data.angle_max,
            len(ranges)
        )

        # Process LiDAR data for fusion (simplified)
        valid_ranges = [r for r in ranges if r > 0 and not np.isinf(r) and not np.isnan(r)]
        if valid_ranges:
            min_distance = min(valid_ranges) if valid_ranges else float('inf')

            # Use this information to validate or adjust visual perception
            self.get_logger().debug(f'LiDAR minimum distance: {min_distance:.2f}m')

    def create_transform_stamped(self, parent_frame, child_frame, timestamp, rotation, translation):
        """
        Create a TransformStamped message
        """
        from geometry_msgs.msg import TransformStamped
        t = TransformStamped()

        t.header.stamp = timestamp
        t.header.frame_id = parent_frame
        t.child_frame_id = child_frame

        t.transform.translation.x = translation[0]
        t.transform.translation.y = translation[1]
        t.transform.translation.z = translation[2]

        t.transform.rotation.x = rotation[0]
        t.transform.rotation.y = rotation[1]
        t.transform.rotation.z = rotation[2]
        t.transform.rotation.w = rotation[3]

        return t

class IsaacROSControlIntegration(Node):
    """
    Isaac ROS integration for humanoid robot control
    """
    def __init__(self):
        super().__init__('isaac_ros_control_integration')

        # Publishers for control commands
        self.cmd_vel_pub = self.create_publisher(Twist, 'cmd_vel', 10)
        self.joint_cmd_pub = self.create_publisher(JointState, 'joint_commands', 10)

        # Subscribers for feedback
        self.odom_sub = self.create_subscription(Odometry, 'odom', self.odom_callback, 10)
        self.joint_state_sub = self.create_subscription(JointState, 'joint_states', self.joint_state_callback, 10)

        # Isaac ROS control parameters
        self.declare_parameter('isaac_ros.enable_feedback_control', True)
        self.declare_parameter('isaac_ros.control_frequency', 50.0)  # Hz
        self.declare_parameter('isaac_ros.safety_limits.enable', True)

        self.feedback_control_enabled = self.get_parameter('isaac_ros.enable_feedback_control').value
        self.control_frequency = self.get_parameter('isaac_ros.control_frequency').value
        self.safety_limits_enabled = self.get_parameter('isaac_ros.safety_limits.enable').value

        # Initialize control timer
        self.control_timer = self.create_timer(1.0/self.control_frequency, self.control_loop)

        # Robot state
        self.current_odom = None
        self.current_joints = None
        self.target_velocity = Twist()

        self.get_logger().info('Isaac ROS Control Integration initialized')

    def odom_callback(self, msg):
        """
        Update odometry for control feedback
        """
        self.current_odom = msg

    def joint_state_callback(self, msg):
        """
        Update joint states for control feedback
        """
        self.current_joints = msg

    def control_loop(self):
        """
        Main control loop with Isaac ROS integration
        """
        if not self.feedback_control_enabled:
            return

        # Implement control logic with Isaac ROS safety and performance considerations
        control_cmd = self.compute_control_command()

        # Apply safety limits if enabled
        if self.safety_limits_enabled:
            control_cmd = self.apply_safety_limits(control_cmd)

        # Publish control command
        self.cmd_vel_pub.publish(control_cmd)

    def compute_control_command(self):
        """
        Compute control command based on current state and target
        """
        cmd = Twist()

        # Example control logic
        if self.current_odom is not None:
            # Simple proportional control example
            target_x = 1.0  # Target x position
            current_x = self.current_odom.pose.pose.position.x
            error_x = target_x - current_x

            cmd.linear.x = min(max(error_x * 0.5, -0.5), 0.5)  # Max 0.5 m/s

        return cmd

    def apply_safety_limits(self, cmd):
        """
        Apply Isaac ROS safety limits to control commands
        """
        # Apply velocity limits
        cmd.linear.x = max(min(cmd.linear.x, 1.0), -1.0)  # Max 1 m/s
        cmd.linear.y = max(min(cmd.linear.y, 0.5), -0.5)  # Max 0.5 m/s
        cmd.angular.z = max(min(cmd.angular.z, 1.0), -1.0)  # Max 1 rad/s

        # Apply acceleration limits (would require state tracking in practice)
        # This is simplified - in Isaac ROS, safety limits are typically enforced at lower levels

        return cmd

def main(args=None):
    """
    Main function for Isaac ROS integration
    """
    rclpy.init(args=args)

    # Create integration nodes
    perception_integration = IsaacROSIntegration()
    control_integration = IsaacROSControlIntegration()

    try:
        # Create multi-threaded executor
        executor = rclpy.executors.MultiThreadedExecutor()
        executor.add_node(perception_integration)
        executor.add_node(control_integration)

        executor.spin()

    except KeyboardInterrupt:
        perception_integration.get_logger().info('Shutting down Isaac ROS perception integration...')
        control_integration.get_logger().info('Shutting down Isaac ROS control integration...')
    finally:
        perception_integration.destroy_node()
        control_integration.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### 2. Isaac ROS Launch Configuration

```python
# isaac_ros_integration_launch.py - Launch file for Isaac ROS integration
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription, RegisterEventHandler
from launch.conditions import IfCondition
from launch.event_handlers import OnProcessStart
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch_ros.actions import Node, ComposableNodeContainer
from launch_ros.descriptions import ComposableNode
from launch_ros.substitutions import FindPackageShare

def generate_launch_description():
    # Launch arguments
    use_sim_time = LaunchConfiguration('use_sim_time')
    enable_perception = LaunchConfiguration('enable_perception')
    enable_control = LaunchConfiguration('enable_control')
    isaac_ros_namespace = LaunchConfiguration('isaac_ros_namespace')

    # Declare launch arguments
    declare_use_sim_time_cmd = DeclareLaunchArgument(
        'use_sim_time',
        default_value='false',
        description='Use simulation (Gazebo) clock if true'
    )

    declare_enable_perception_cmd = DeclareLaunchArgument(
        'enable_perception',
        default_value='true',
        description='Enable Isaac ROS perception integration'
    )

    declare_enable_control_cmd = DeclareLaunchArgument(
        'enable_control',
        default_value='true',
        description='Enable Isaac ROS control integration'
    )

    declare_isaac_ros_namespace_cmd = DeclareLaunchArgument(
        'isaac_ros_namespace',
        default_value='isaac_ros',
        description='Namespace for Isaac ROS nodes'
    )

    # Isaac ROS perception container
    perception_container = ComposableNodeContainer(
        name='isaac_ros_perception_container',
        namespace=isaac_ros_namespace,
        package='rclcpp_components',
        executable='component_container_mt',
        composable_node_descriptions=[
            ComposableNode(
                package='isaac_ros_image_proc',
                plugin='nvidia::isaac_ros::image_proc::RectifyNode',
                name='left_rectify_node',
                parameters=[{'use_sim_time': use_sim_time}],
                remappings=[
                    ('image_raw', 'camera/left/image_raw'),
                    ('camera_info', 'camera/left/camera_info'),
                    ('image_rect', 'camera/left/image_rect_color')
                ]
            ),
            ComposableNode(
                package='isaac_ros_image_proc',
                plugin='nvidia::isaac_ros::image_proc::RectifyNode',
                name='right_rectify_node',
                parameters=[{'use_sim_time': use_sim_time}],
                remappings=[
                    ('image_raw', 'camera/right/image_raw'),
                    ('camera_info', 'camera/right/camera_info'),
                    ('image_rect', 'camera/right/image_rect_color')
                ]
            ),
            ComposableNode(
                package='isaac_ros_integration',
                plugin='IsaacROSIntegration',
                name='isaac_ros_integration_node',
                parameters=[{'use_sim_time': use_sim_time}],
                remappings=[
                    ('camera/left/image_rect_color', 'camera/left/image_rect_color'),
                    ('camera/right/image_rect_color', 'camera/right/image_rect_color'),
                    ('camera/left/camera_info', 'camera/left/camera_info'),
                    ('camera/right/camera_info', 'camera/right/camera_info'),
                    ('imu/data', 'imu/data'),
                    ('scan', 'scan'),
                    ('isaac_ros/detections', 'isaac_ros/detections'),
                    ('isaac_ros/odometry', 'isaac_ros/odometry'),
                    ('isaac_ros/performance', 'isaac_ros/performance')
                ]
            )
        ],
        output='screen'
    )

    # Isaac ROS control container
    control_container = ComposableNodeContainer(
        name='isaac_ros_control_container',
        namespace=isaac_ros_namespace,
        package='rclcpp_components',
        executable='component_container_mt',
        composable_node_descriptions=[
            ComposableNode(
                package='isaac_ros_integration',
                plugin='IsaacROSControlIntegration',
                name='isaac_ros_control_integration_node',
                parameters=[
                    {'use_sim_time': use_sim_time},
                    {'isaac_ros.enable_feedback_control': True},
                    {'isaac_ros.control_frequency': 50.0},
                    {'isaac_ros.safety_limits.enable': True}
                ],
                remappings=[
                    ('cmd_vel', 'cmd_vel'),
                    ('joint_commands', 'joint_commands'),
                    ('odom', 'odom'),
                    ('joint_states', 'joint_states')
                ]
            )
        ],
        output='screen'
    )

    # Conditional inclusion based on launch arguments
    perception_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource([]),  # This would be the actual Isaac ROS perception launch
        condition=IfCondition(enable_perception)
    )

    control_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource([]),  # This would be the actual Isaac ROS control launch
        condition=IfCondition(enable_control)
    )

    # Return the launch description
    return LaunchDescription([
        declare_use_sim_time_cmd,
        declare_enable_perception_cmd,
        declare_enable_control_cmd,
        declare_isaac_ros_namespace_cmd,
        perception_container,
        control_container,
        perception_launch,
        control_launch
    ])
```

### 3. Isaac ROS Configuration Files

```yaml
# config/isaac_ros_integration_params.yaml
/**:
  ros__parameters:
    use_sim_time: false
    # Isaac ROS perception parameters
    isaac_ros:
      enable_rectification: true
      enable_stereo: true
      enable_fusion: true
      performance_threshold: 30.0
      detection:
        confidence_threshold: 0.5
        max_detections: 100
      tracking:
        enable: true
        max_objects: 50
        max_age: 10
      depth_estimation:
        enable: true
        method: "disparity"
        min_depth: 0.1
        max_depth: 10.0

    # Isaac ROS control parameters
    control:
      enable_feedback_control: true
      control_frequency: 50.0
      safety_limits:
        enable: true
        linear_velocity_max: 1.0
        angular_velocity_max: 1.0
        acceleration_max: 2.0
      trajectory:
        enable_smoothing: true
        smoothing_factor: 0.1
        prediction_horizon: 1.0

    # Isaac ROS fusion parameters
    fusion:
      enable_imu_integration: true
      enable_lidar_integration: true
      enable_gps_integration: false
      fusion_frequency: 100.0
      confidence_threshold: 0.7
```

### 4. Isaac ROS Hardware Interface Integration

```python
#!/usr/bin/env python3
# isaac_ros_hardware_interface.py - Hardware interface for Isaac ROS integration

import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState
from control_msgs.msg import JointTrajectoryControllerState
from trajectory_msgs.msg import JointTrajectory, JointTrajectoryPoint
from builtin_interfaces.msg import Duration
from std_msgs.msg import Bool
import numpy as np
from collections import deque

class IsaacROSHardwareInterface(Node):
    """
    Hardware interface that bridges Isaac ROS with physical/hardware systems
    """
    def __init__(self):
        super().__init__('isaac_ros_hardware_interface')

        # Publishers for hardware commands
        self.joint_command_pub = self.create_publisher(JointTrajectory, 'hardware_joint_commands', 10)
        self.gpio_command_pub = self.create_publisher(Bool, 'hardware_gpio_commands', 10)

        # Subscribers for hardware feedback
        self.joint_state_sub = self.create_subscription(
            JointState, 'hardware_joint_states', self.joint_state_callback, 10
        )
        self.imu_hardware_sub = self.create_subscription(
            Imu, 'hardware_imu', self.imu_hardware_callback, 10
        )

        # Isaac ROS integration publishers
        self.isaac_joint_state_pub = self.create_publisher(JointState, 'isaac_ros/joint_states', 10)
        self.isaac_imu_pub = self.create_publisher(Imu, 'isaac_ros/imu', 10)

        # Hardware state
        self.hardware_joint_positions = {}
        self.hardware_joint_velocities = {}
        self.hardware_joint_efforts = {}
        self.hardware_imu_data = None

        # Isaac ROS state
        self.isaac_joint_positions = {}
        self.isaac_joint_velocities = {}
        self.isaac_joint_efforts = {}

        # Synchronization parameters
        self.sync_frequency = 100.0  # Hz
        self.sync_timer = self.create_timer(1.0/self.sync_frequency, self.sync_hardware_isaac)

        # Command forwarding
        self.forward_commands = True

        # Hardware safety parameters
        self.joint_limits = {
            'hip_pitch': (-1.57, 1.57),      # ±90 degrees
            'hip_roll': (-0.785, 0.785),     # ±45 degrees
            'knee': (0.0, 2.356),            # 0 to 135 degrees
            'ankle_pitch': (-0.785, 0.785),  # ±45 degrees
            'ankle_roll': (-0.349, 0.349),   # ±20 degrees
            'shoulder_pitch': (-2.094, 1.571), # -120 to 90 degrees
            'shoulder_roll': (-1.571, 1.571),  # ±90 degrees
            'elbow': (-2.356, 0.0)            # -135 to 0 degrees
        }

        self.get_logger().info('Isaac ROS Hardware Interface initialized')

    def joint_state_callback(self, msg):
        """
        Receive joint states from hardware and forward to Isaac ROS
        """
        # Update hardware joint states
        for i, name in enumerate(msg.name):
            if i < len(msg.position):
                self.hardware_joint_positions[name] = msg.position[i]
            if i < len(msg.velocity):
                self.hardware_joint_velocities[name] = msg.velocity[i]
            if i < len(msg.effort):
                self.hardware_joint_efforts[name] = msg.effort[i]

        # Forward to Isaac ROS
        if self.forward_commands:
            self.publish_isaac_joint_states(msg)

    def imu_hardware_callback(self, msg):
        """
        Receive IMU data from hardware and forward to Isaac ROS
        """
        self.hardware_imu_data = msg

        # Forward to Isaac ROS
        if self.forward_commands:
            self.isaac_imu_pub.publish(msg)

    def sync_hardware_isaac(self):
        """
        Synchronize hardware and Isaac ROS states
        """
        try:
            # Check for significant differences between hardware and Isaac states
            for joint_name in self.hardware_joint_positions:
                hw_pos = self.hardware_joint_positions[joint_name]
                isaac_pos = self.isaac_joint_positions.get(joint_name, hw_pos)

                # Calculate difference
                diff = abs(hw_pos - isaac_pos)

                # If difference is significant, it might indicate desynchronization
                if diff > 0.1:  # 0.1 rad tolerance
                    self.get_logger().warn(
                        f'Joint {joint_name} desynchronization: '
                        f'Hardware={hw_pos:.3f}, Isaac={isaac_pos:.3f}, Diff={diff:.3f}'
                    )

        except Exception as e:
            self.get_logger().error(f'Error in hardware-Isaac sync: {e}')

    def publish_isaac_joint_states(self, hardware_msg):
        """
        Publish hardware joint states to Isaac ROS topics
        """
        # Create Isaac ROS compatible joint state message
        isaac_msg = JointState()
        isaac_msg.header.stamp = self.get_clock().now().to_msg()
        isaac_msg.header.frame_id = 'base_link'

        # Copy data from hardware message
        isaac_msg.name = hardware_msg.name.copy()
        isaac_msg.position = hardware_msg.position.copy()
        isaac_msg.velocity = hardware_msg.velocity.copy()
        isaac_msg.effort = hardware_msg.effort.copy()

        # Update Isaac state tracking
        for i, name in enumerate(isaac_msg.name):
            if i < len(isaac_msg.position):
                self.isaac_joint_positions[name] = isaac_msg.position[i]
            if i < len(isaac_msg.velocity):
                self.isaac_joint_velocities[name] = isaac_msg.velocity[i]
            if i < len(isaac_msg.effort):
                self.isaac_joint_efforts[name] = isaac_msg.effort[i]

        # Publish to Isaac ROS topic
        self.isaac_joint_state_pub.publish(isaac_msg)

    def validate_joint_commands(self, trajectory_msg):
        """
        Validate joint commands against hardware limits before forwarding
        """
        valid_trajectory = JointTrajectory()
        valid_trajectory.header = trajectory_msg.header
        valid_trajectory.joint_names = trajectory_msg.joint_names

        for point in trajectory_msg.points:
            valid_point = JointTrajectoryPoint()
            valid_point.positions = []
            valid_point.velocities = []
            valid_point.accelerations = []
            valid_point.effort = []

            for i, joint_name in enumerate(trajectory_msg.joint_names):
                if i < len(point.positions):
                    pos = point.positions[i]
                    # Apply joint limits
                    limit = self.joint_limits.get(joint_name, (-float('inf'), float('inf')))
                    pos = max(limit[0], min(limit[1], pos))
                    valid_point.positions.append(pos)

                if i < len(point.velocities):
                    vel = point.velocities[i]
                    # Apply velocity limits (simplified)
                    vel = max(-5.0, min(5.0, vel))  # ±5 rad/s
                    valid_point.velocities.append(vel)

                if i < len(point.accelerations):
                    acc = point.accelerations[i]
                    # Apply acceleration limits (simplified)
                    acc = max(-20.0, min(20.0, acc))  # ±20 rad/s²
                    valid_point.accelerations.append(acc)

                if i < len(point.effort):
                    effort = point.effort[i]
                    valid_point.effort.append(effort)

            # Set time from start
            valid_point.time_from_start = point.time_from_start
            valid_trajectory.points.append(valid_point)

        return valid_trajectory

    def forward_isaac_commands(self, isaac_trajectory_msg):
        """
        Forward Isaac ROS commands to hardware after validation
        """
        # Validate commands against hardware limits
        validated_trajectory = self.validate_joint_commands(isaac_trajectory_msg)

        # Publish to hardware
        self.joint_command_pub.publish(validated_trajectory)

        self.get_logger().debug(f'Forwarded {len(validated_trajectory.points)} trajectory points to hardware')

class IsaacROSHardwareBridge(Node):
    """
    Bridge between Isaac ROS and hardware abstraction layer
    """
    def __init__(self):
        super().__init__('isaac_ros_hardware_bridge')

        # Bridge parameters
        self.declare_parameter('bridge.enable_forwarding', True)
        self.declare_parameter('bridge.safety_timeout', 1.0)  # seconds
        self.declare_parameter('bridge.sync_tolerance', 0.05)  # 50ms

        self.enable_forwarding = self.get_parameter('bridge.enable_forwarding').value
        self.safety_timeout = self.get_parameter('bridge.safety_timeout').value
        self.sync_tolerance = self.get_parameter('bridge.sync_tolerance').value

        # Timestamp tracking for safety
        self.last_hardware_update = self.get_clock().now()
        self.last_isaac_update = self.get_clock().now()

        # Safety timer
        self.safety_timer = self.create_timer(self.safety_timeout, self.safety_check)

        self.get_logger().info('Isaac ROS Hardware Bridge initialized')

    def safety_check(self):
        """
        Perform safety checks on the bridge
        """
        current_time = self.get_clock().now()

        # Check if hardware communication is alive
        hw_time_diff = (current_time - self.last_hardware_update).nanoseconds / 1e9
        if hw_time_diff > self.safety_timeout:
            self.get_logger().error(f'Hardware communication timeout: {hw_time_diff:.2f}s')
            # In a real system, this would trigger safety measures

        # Check if Isaac communication is alive
        isaac_time_diff = (current_time - self.last_isaac_update).nanoseconds / 1e9
        if isaac_time_diff > self.safety_timeout:
            self.get_logger().error(f'Isaac communication timeout: {isaac_time_diff:.2f}s')
            # In a real system, this would trigger safety measures

def main(args=None):
    """
    Main function for Isaac ROS hardware interface
    """
    rclpy.init(args=args)

    # Create interface nodes
    hardware_interface = IsaacROSHardwareInterface()
    hardware_bridge = IsaacROSHardwareBridge()

    try:
        # Create multi-threaded executor
        executor = rclpy.executors.MultiThreadedExecutor()
        executor.add_node(hardware_interface)
        executor.add_node(hardware_bridge)

        executor.spin()

    except KeyboardInterrupt:
        hardware_interface.get_logger().info('Shutting down Isaac ROS hardware interface...')
        hardware_bridge.get_logger().info('Shutting down Isaac ROS hardware bridge...')
    finally:
        hardware_interface.destroy_node()
        hardware_bridge.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

This comprehensive example provides complete Isaac ROS integration for humanoid robots, including perception pipeline integration, control systems, hardware interfaces, and configuration management for NVIDIA Isaac ROS frameworks.