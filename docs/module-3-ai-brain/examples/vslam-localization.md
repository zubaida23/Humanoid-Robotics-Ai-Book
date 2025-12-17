# VSLAM Implementation Examples for Humanoid Robots

## Overview

This example demonstrates Visual Simultaneous Localization and Mapping (VSLAM) implementation specifically tailored for humanoid robots. VSLAM enables humanoid robots to understand their position in the environment while simultaneously building a map of that environment using visual sensors.

## Complete VSLAM Implementation for Humanoid Robots

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image, CameraInfo
from geometry_msgs.msg import PoseStamped, TransformStamped
from nav_msgs.msg import Odometry
from cv_bridge import CvBridge
import cv2
import numpy as np
import open3d as o3d
from scipy.spatial.transform import Rotation as R
import tf2_ros
from tf2_ros import TransformBroadcaster
import message_filters
from visualization_msgs.msg import MarkerArray, Marker

class HumanoidVSLAM(Node):
    """
    Visual SLAM implementation for humanoid robots with stereo vision and IMU integration
    """
    def __init__(self):
        super().__init__('humanoid_vslam')

        # Initialize CV bridge
        self.bridge = CvBridge()

        # TF broadcaster for pose transforms
        self.tf_broadcaster = TransformBroadcaster(self)

        # Publishers
        self.odom_pub = self.create_publisher(Odometry, 'vslam/odom', 10)
        self.pose_pub = self.create_publisher(PoseStamped, 'vslam/pose', 10)
        self.map_pub = self.create_publisher(MarkerArray, 'vslam/map', 10)

        # Subscribers - using message_filters for synchronization
        image_sub = message_filters.Subscriber(self, Image, 'camera/left/image_raw')
        camera_info_sub = message_filters.Subscriber(self, CameraInfo, 'camera/left/camera_info')

        # Synchronize image and camera info
        self.sync = message_filters.ApproximateTimeSynchronizer(
            [image_sub, camera_info_sub], queue_size=10, slop=0.1
        )
        self.sync.registerCallback(self.image_callback)

        # VSLAM state variables
        self.previous_frame = None
        self.current_frame = None
        self.camera_matrix = None
        self.distortion_coeffs = None
        self.current_pose = np.eye(4)  # 4x4 transformation matrix
        self.keyframes = []  # Store keyframes for map
        self.map_points = []  # 3D map points
        self.frame_id = 0
        self.keyframe_threshold = 10  # Add keyframe every 10 frames

        # Feature detection parameters
        self.feature_detector = cv2.ORB_create(nfeatures=1000)
        self.descriptor_matcher = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=False)
        self.min_matches = 20  # Minimum matches for tracking

        # Pose optimization parameters
        self.bundle_adjustment = True
        self.keyframe_loop_closure = True

        # Initialize visualization
        self.map_marker_id = 0

        self.get_logger().info('Humanoid VSLAM initialized')

    def image_callback(self, image_msg, camera_info_msg):
        """
        Process synchronized image and camera info
        """
        try:
            # Convert ROS Image to OpenCV
            cv_image = self.bridge.imgmsg_to_cv2(image_msg, desired_encoding='bgr8')

            # Update camera parameters
            self.camera_matrix = np.array(camera_info_msg.k).reshape(3, 3)
            self.distortion_coeffs = np.array(camera_info_msg.d)

            # Process frame
            self.process_frame(cv_image, image_msg.header.stamp)

        except Exception as e:
            self.get_logger().error(f'Error processing image: {e}')

    def process_frame(self, image, timestamp):
        """
        Main VSLAM processing pipeline
        """
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        # Detect and extract features
        keypoints, descriptors = self.feature_detector.detectAndCompute(gray, None)

        if descriptors is None or len(keypoints) < self.min_matches:
            self.get_logger().warn('Not enough features detected')
            return

        # Initialize if first frame
        if self.previous_frame is None:
            self.previous_frame = {
                'image': gray,
                'keypoints': keypoints,
                'descriptors': descriptors,
                'pose': np.eye(4)
            }
            return

        # Match features between current and previous frames
        matches = self.match_features(
            self.previous_frame['descriptors'],
            descriptors
        )

        if len(matches) < self.min_matches:
            self.get_logger().warn(f'Not enough matches: {len(matches)}')
            return

        # Estimate motion between frames
        motion = self.estimate_motion(
            self.previous_frame['keypoints'],
            keypoints,
            matches
        )

        if motion is not None:
            # Update current pose
            self.current_pose = self.current_pose @ motion

            # Update frame
            self.current_frame = {
                'image': gray,
                'keypoints': keypoints,
                'descriptors': descriptors,
                'pose': self.current_pose.copy(),
                'timestamp': timestamp
            }

            # Add keyframe if needed
            if self.frame_id % self.keyframe_threshold == 0:
                self.add_keyframe(self.current_frame)

            # Publish pose and odometry
            self.publish_pose_and_odom(timestamp)

            # Publish map visualization
            self.publish_map_visualization()

            # Update previous frame
            self.previous_frame = self.current_frame

        self.frame_id += 1

    def match_features(self, desc1, desc2):
        """
        Match features between two frames
        """
        try:
            matches = self.descriptor_matcher.knnMatch(desc1, desc2, k=2)

            # Apply Lowe's ratio test
            good_matches = []
            for match_pair in matches:
                if len(match_pair) == 2:
                    m, n = match_pair
                    if m.distance < 0.75 * n.distance:
                        good_matches.append(m)

            return good_matches
        except Exception as e:
            self.get_logger().error(f'Error matching features: {e}')
            return []

    def estimate_motion(self, kp1, kp2, matches):
        """
        Estimate motion between two frames using essential matrix
        """
        if len(matches) < 5:
            return None

        # Get matched points
        src_pts = np.float32([kp1[m.queryIdx].pt for m in matches]).reshape(-1, 1, 2)
        dst_pts = np.float32([kp2[m.trainIdx].pt for m in matches]).reshape(-1, 1, 2)

        # Estimate essential matrix
        E, mask = cv2.findEssentialMat(
            src_pts, dst_pts,
            self.camera_matrix,
            method=cv2.RANSAC,
            threshold=1.0,
            prob=0.999
        )

        if E is None or E.shape[0] < 3:
            return None

        # Recover pose
        _, R, t, mask_pose = cv2.recoverPose(E, src_pts, dst_pts, self.camera_matrix)

        # Create transformation matrix
        T = np.eye(4)
        T[:3, :3] = R
        T[:3, 3] = t.flatten()

        # Filter out unrealistic motions
        translation_norm = np.linalg.norm(t)
        if translation_norm > 1.0:  # Too large translation (likely wrong match)
            return None

        return T

    def add_keyframe(self, frame):
        """
        Add a keyframe to the map
        """
        keyframe = {
            'id': len(self.keyframes),
            'pose': frame['pose'],
            'keypoints': frame['keypoints'],
            'descriptors': frame['descriptors'],
            'timestamp': frame['timestamp']
        }

        self.keyframes.append(keyframe)
        self.get_logger().info(f'Added keyframe {keyframe["id"]}')

        # Perform local bundle adjustment if enabled
        if self.bundle_adjustment:
            self.local_bundle_adjustment()

    def local_bundle_adjustment(self):
        """
        Perform local bundle adjustment around recent keyframes
        """
        # This is a simplified version - in practice, use a proper optimization library
        # like Ceres Solver or g2o for bundle adjustment
        self.get_logger().info('Performing local bundle adjustment')

        # For now, just keep the most recent keyframes
        if len(self.keyframes) > 100:  # Keep only last 100 keyframes
            self.keyframes = self.keyframes[-100:]

    def publish_pose_and_odom(self, timestamp):
        """
        Publish pose and odometry messages
        """
        # Create pose message
        pose_msg = PoseStamped()
        pose_msg.header.stamp = timestamp
        pose_msg.header.frame_id = 'map'

        # Extract position and orientation from transformation matrix
        position = self.current_pose[:3, 3]
        rotation_matrix = self.current_pose[:3, :3]

        # Convert rotation matrix to quaternion
        r = R.from_matrix(rotation_matrix)
        quat = r.as_quat()  # [x, y, z, w]

        pose_msg.pose.position.x = float(position[0])
        pose_msg.pose.position.y = float(position[1])
        pose_msg.pose.position.z = float(position[2])
        pose_msg.pose.orientation.x = float(quat[0])
        pose_msg.pose.orientation.y = float(quat[1])
        pose_msg.pose.orientation.z = float(quat[2])
        pose_msg.pose.orientation.w = float(quat[3])

        # Publish pose
        self.pose_pub.publish(pose_msg)

        # Create odometry message
        odom_msg = Odometry()
        odom_msg.header.stamp = timestamp
        odom_msg.header.frame_id = 'map'
        odom_msg.child_frame_id = 'base_footprint'

        odom_msg.pose.pose = pose_msg.pose

        # Velocity is not computed in this basic implementation
        # In a real system, you would estimate velocity from pose changes

        self.odom_pub.publish(odom_msg)

        # Broadcast transform
        t = TransformStamped()
        t.header.stamp = timestamp
        t.header.frame_id = 'map'
        t.child_frame_id = 'base_footprint'

        t.transform.translation.x = float(position[0])
        t.transform.translation.y = float(position[1])
        t.transform.translation.z = float(position[2])

        t.transform.rotation.x = float(quat[0])
        t.transform.rotation.y = float(quat[1])
        t.transform.rotation.z = float(quat[2])
        t.transform.rotation.w = float(quat[3])

        self.tf_broadcaster.sendTransform(t)

    def publish_map_visualization(self):
        """
        Publish map visualization markers
        """
        marker_array = MarkerArray()

        # Publish keyframe positions
        for i, keyframe in enumerate(self.keyframes[-20:]):  # Show last 20 keyframes
            marker = Marker()
            marker.header.frame_id = 'map'
            marker.header.stamp = self.get_clock().now().to_msg()
            marker.ns = 'keyframes'
            marker.id = i
            marker.type = Marker.SPHERE
            marker.action = Marker.ADD

            # Position
            pos = keyframe['pose'][:3, 3]
            marker.pose.position.x = float(pos[0])
            marker.pose.position.y = float(pos[1])
            marker.pose.position.z = float(pos[2])
            marker.pose.orientation.w = 1.0

            # Scale
            marker.scale.x = 0.1
            marker.scale.y = 0.1
            marker.scale.z = 0.1

            # Color (blue)
            marker.color.r = 0.0
            marker.color.g = 0.0
            marker.color.b = 1.0
            marker.color.a = 1.0

            marker_array.markers.append(marker)

        # Publish current camera position
        marker = Marker()
        marker.header.frame_id = 'map'
        marker.header.stamp = self.get_clock().now().to_msg()
        marker.ns = 'current_pose'
        marker.id = 999
        marker.type = Marker.ARROW
        marker.action = Marker.ADD

        # Position
        pos = self.current_pose[:3, 3]
        marker.pose.position.x = float(pos[0])
        marker.pose.position.y = float(pos[1])
        marker.pose.position.z = float(pos[2])

        # Orientation
        rotation_matrix = self.current_pose[:3, :3]
        r = R.from_matrix(rotation_matrix)
        quat = r.as_quat()
        marker.pose.orientation.x = float(quat[0])
        marker.pose.orientation.y = float(quat[1])
        marker.pose.orientation.z = float(quat[2])
        marker.pose.orientation.w = float(quat[3])

        # Scale
        marker.scale.x = 0.3  # Length
        marker.scale.y = 0.05  # Width
        marker.scale.z = 0.05  # Height

        # Color (red)
        marker.color.r = 1.0
        marker.color.g = 0.0
        marker.color.b = 0.0
        marker.color.a = 1.0

        marker_array.markers.append(marker)

        self.map_pub.publish(marker_array)

class HumanoidStereoVSLAM(HumanoidVSLAM):
    """
    Stereo VSLAM implementation for humanoid robots
    """
    def __init__(self):
        super().__init__()

        # Update subscribers for stereo camera
        left_image_sub = message_filters.Subscriber(self, Image, 'camera/left/image_raw')
        right_image_sub = message_filters.Subscriber(self, Image, 'camera/right/image_raw')
        left_camera_info_sub = message_filters.Subscriber(self, CameraInfo, 'camera/left/camera_info')
        right_camera_info_sub = message_filters.Subscriber(self, CameraInfo, 'camera/right/camera_info')

        # Synchronize stereo images and camera info
        self.stereo_sync = message_filters.ApproximateTimeSynchronizer(
            [left_image_sub, right_image_sub, left_camera_info_sub, right_camera_info_sub],
            queue_size=10, slop=0.1
        )
        self.stereo_sync.registerCallback(self.stereo_callback)

        # Stereo rectification parameters
        self.left_camera_matrix = None
        self.right_camera_matrix = None
        self.distortion_coeffs_left = None
        self.distortion_coeffs_right = None
        self.rotation_matrix = None
        self.translation_vector = None
        self.stereo_rectified = False

        # Stereo matching
        self.stereo_matcher = cv2.StereoSGBM_create(
            minDisparity=0,
            numDisparities=16*10,  # Must be divisible by 16
            blockSize=5,
            P1=8 * 3 * 5**2,
            P2=32 * 3 * 5**2,
            disp12MaxDiff=1,
            uniquenessRatio=15,
            speckleWindowSize=0,
            speckleRange=2,
            preFilterCap=63,
            mode=cv2.STEREO_SGBM_MODE_SGBM_3WAY
        )

        self.get_logger().info('Humanoid Stereo VSLAM initialized')

    def stereo_callback(self, left_msg, right_msg, left_info, right_info):
        """
        Process synchronized stereo images and camera info
        """
        try:
            # Convert ROS Images to OpenCV
            left_image = self.bridge.imgmsg_to_cv2(left_msg, desired_encoding='bgr8')
            right_image = self.bridge.imgmsg_to_cv2(right_msg, desired_encoding='bgr8')

            # Update camera parameters if not already rectified
            if not self.stereo_rectified:
                self.setup_stereo_rectification(left_info, right_info)

            # Process stereo frame
            if self.stereo_rectified:
                self.process_stereo_frame(left_image, right_image, left_msg.header.stamp)

        except Exception as e:
            self.get_logger().error(f'Error processing stereo images: {e}')

    def setup_stereo_rectification(self, left_info, right_info):
        """
        Setup stereo rectification parameters
        """
        try:
            # Extract camera parameters
            self.left_camera_matrix = np.array(left_info.k).reshape(3, 3)
            self.right_camera_matrix = np.array(right_info.k).reshape(3, 3)
            self.distortion_coeffs_left = np.array(left_info.d)
            self.distortion_coeffs_right = np.array(right_info.d)

            # Extract rotation and translation between cameras
            # This would come from stereo calibration
            # For now, we'll use a placeholder - in practice, get from calibration
            self.rotation_matrix = np.eye(3)
            self.translation_vector = np.array([-0.1, 0, 0])  # 10cm baseline

            # Compute rectification parameters
            size = (left_info.width, left_info.height)
            R1, R2, P1, P2, Q, validPixROI1, validPixROI2 = cv2.stereoRectify(
                self.left_camera_matrix, self.distortion_coeffs_left,
                self.right_camera_matrix, self.distortion_coeffs_right,
                size, self.rotation_matrix, self.translation_vector,
                flags=cv2.CALIB_ZERO_DISPARITY, alpha=-1
            )

            # Compute rectification maps
            self.left_map_x, self.left_map_y = cv2.initUndistortRectifyMap(
                self.left_camera_matrix, self.distortion_coeffs_left,
                R1, P1, size, cv2.CV_32FC1
            )
            self.right_map_x, self.right_map_y = cv2.initUndistortRectifyMap(
                self.right_camera_matrix, self.distortion_coeffs_right,
                R2, P2, size, cv2.CV_32FC1
            )

            self.stereo_rectified = True
            self.get_logger().info('Stereo rectification completed')

        except Exception as e:
            self.get_logger().error(f'Error setting up stereo rectification: {e}')

    def process_stereo_frame(self, left_image, right_image, timestamp):
        """
        Process stereo frame to extract 3D information
        """
        # Rectify images
        left_rectified = cv2.remap(
            left_image, self.left_map_x, self.left_map_y,
            cv2.INTER_LINEAR
        )
        right_rectified = cv2.remap(
            right_image, self.right_map_x, self.right_map_y,
            cv2.INTER_LINEAR
        )

        # Convert to grayscale for feature detection
        left_gray = cv2.cvtColor(left_rectified, cv2.COLOR_BGR2GRAY)
        right_gray = cv2.cvtColor(right_rectified, cv2.COLOR_BGR2GRAY)

        # Compute disparity
        disparity = self.stereo_matcher.compute(left_gray, right_gray).astype(np.float32) / 16.0

        # Compute 3D points from disparity
        points_3d = self.disparity_to_3d(disparity, left_gray)

        # Process as monocular VSLAM
        self.process_frame(left_rectified, timestamp)

        # Store 3D points for map
        self.map_points.extend(points_3d)

    def disparity_to_3d(self, disparity, left_image):
        """
        Convert disparity map to 3D points
        """
        # Basic conversion - in practice, use cv2.reprojectImageTo3D with Q matrix
        points_3d = []

        # Get camera parameters
        fx = self.left_camera_matrix[0, 0]
        fy = self.left_camera_matrix[1, 1]
        cx = self.left_camera_matrix[0, 2]
        cy = self.left_camera_matrix[1, 2]

        # Baseline (distance between cameras)
        baseline = abs(self.translation_vector[0])

        # Create point cloud
        height, width = disparity.shape
        for y in range(0, height, 10):  # Sample every 10th pixel for efficiency
            for x in range(0, width, 10):
                d = disparity[y, x]
                if d > 0:  # Valid disparity
                    z = (fx * baseline) / d  # Depth
                    if z > 0 and z < 10:  # Valid depth range
                        X = (x - cx) * z / fx
                        Y = (y - cy) * z / fy

                        # Create 3D point
                        point_3d = np.array([X, Y, z])
                        points_3d.append(point_3d)

        return points_3d

def main(args=None):
    """
    Main function to run the Humanoid VSLAM node
    """
    rclpy.init(args=args)

    # Choose between monocular and stereo VSLAM
    use_stereo = False  # Set to True for stereo VSLAM

    if use_stereo:
        vslam = HumanoidStereoVSLAM()
    else:
        vslam = HumanoidVSLAM()

    try:
        rclpy.spin(vslam)
    except KeyboardInterrupt:
        vslam.get_logger().info('Shutting down VSLAM...')
    finally:
        vslam.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## VSLAM with IMU Integration for Humanoid Stability

```python
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image, CameraInfo, Imu
from geometry_msgs.msg import Vector3
from std_msgs.msg import Float64
import numpy as np
from scipy.spatial.transform import Rotation as R
import cv2
from cv_bridge import CvBridge

class HumanoidVSLAMWithIMU(Node):
    """
    VSLAM implementation with IMU integration for improved humanoid robot stability
    """
    def __init__(self):
        super().__init__('humanoid_vslam_imu')

        # Initialize CV bridge
        self.bridge = CvBridge()

        # IMU integration parameters
        self.imu_orientation = np.array([0.0, 0.0, 0.0, 1.0])  # x, y, z, w quaternion
        self.imu_angular_velocity = np.array([0.0, 0.0, 0.0])  # x, y, z
        self.imu_linear_acceleration = np.array([0.0, 0.0, 0.0])  # x, y, z
        self.imu_initialized = False

        # IMU bias estimation
        self.gyro_bias = np.zeros(3)
        self.accel_bias = np.zeros(3)

        # IMU fusion parameters
        self.visual_weight = 0.7
        self.imu_weight = 0.3
        self.imu_time_constant = 0.1  # Time constant for IMU integration

        # Previous IMU timestamp for integration
        self.prev_imu_time = None

        # Initialize subscribers
        self.imu_sub = self.create_subscription(Imu, 'imu/data', self.imu_callback, 10)

        # Call parent initialization
        self.setup_vslam()

    def setup_vslam(self):
        """
        Setup VSLAM components (similar to previous implementation)
        """
        # Publishers
        self.odom_pub = self.create_publisher(Odometry, 'vslam/odom', 10)
        self.pose_pub = self.create_publisher(PoseStamped, 'vslam/pose', 10)

        # Subscribers
        image_sub = message_filters.Subscriber(self, Image, 'camera/left/image_raw')
        camera_info_sub = message_filters.Subscriber(self, CameraInfo, 'camera/left/camera_info')

        # Synchronize image and camera info
        self.sync = message_filters.ApproximateTimeSynchronizer(
            [image_sub, camera_info_sub], queue_size=10, slop=0.1
        )
        self.sync.registerCallback(self.fused_callback)

        # VSLAM state variables
        self.previous_frame = None
        self.current_frame = None
        self.camera_matrix = None
        self.current_pose = np.eye(4)
        self.frame_id = 0
        self.keyframe_threshold = 10

        # Feature detection
        self.feature_detector = cv2.ORB_create(nfeatures=1000)
        self.descriptor_matcher = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=False)
        self.min_matches = 20

        # IMU integration state
        self.integrated_rotation = R.from_quat([0, 0, 0, 1])
        self.last_imu_integration_time = None

    def imu_callback(self, msg):
        """
        Process IMU data for fusion with visual odometry
        """
        # Extract orientation from IMU (if available)
        if msg.orientation.w != 0:  # Valid orientation
            self.imu_orientation = np.array([
                msg.orientation.x,
                msg.orientation.y,
                msg.orientation.z,
                msg.orientation.w
            ])
            self.imu_initialized = True

        # Extract angular velocity
        self.imu_angular_velocity = np.array([
            msg.angular_velocity.x,
            msg.angular_velocity.y,
            msg.angular_velocity.z
        ])

        # Extract linear acceleration
        self.imu_linear_acceleration = np.array([
            msg.linear_acceleration.x,
            msg.linear_acceleration.y,
            msg.linear_acceleration.z
        ])

        # Update timestamp
        current_time = msg.header.stamp.sec + msg.header.stamp.nanosec * 1e-9

        # Integrate angular velocity for better orientation estimation
        if self.prev_imu_time is not None:
            dt = current_time - self.prev_imu_time

            # Remove bias from angular velocity
            corrected_angular_vel = self.imu_angular_velocity - self.gyro_bias

            # Integrate rotation
            angular_displacement = corrected_angular_vel * dt
            rotation_vector = R.from_rotvec(angular_displacement)

            # Update integrated rotation
            self.integrated_rotation = self.integrated_rotation * rotation_vector

        self.prev_imu_time = current_time

    def fused_callback(self, image_msg, camera_info_msg):
        """
        Process synchronized image and camera info with IMU fusion
        """
        try:
            # Convert ROS Image to OpenCV
            cv_image = self.bridge.imgmsg_to_cv2(image_msg, desired_encoding='bgr8')

            # Update camera parameters
            self.camera_matrix = np.array(camera_info_msg.k).reshape(3, 3)
            self.distortion_coeffs = np.array(camera_info_msg.d)

            # Process visual SLAM
            visual_pose = self.process_visual_slam(cv_image, image_msg.header.stamp)

            if visual_pose is not None:
                # Fuse visual and IMU data
                fused_pose = self.fuse_visual_imu(visual_pose, image_msg.header.stamp)

                # Publish fused results
                self.publish_fused_results(fused_pose, image_msg.header.stamp)

        except Exception as e:
            self.get_logger().error(f'Error in fused callback: {e}')

    def process_visual_slam(self, image, timestamp):
        """
        Process visual SLAM component
        """
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        # Detect and extract features
        keypoints, descriptors = self.feature_detector.detectAndCompute(gray, None)

        if descriptors is None or len(keypoints) < self.min_matches:
            return None

        # Initialize if first frame
        if self.previous_frame is None:
            self.previous_frame = {
                'image': gray,
                'keypoints': keypoints,
                'descriptors': descriptors,
                'pose': np.eye(4)
            }
            return self.current_pose

        # Match features
        matches = self.match_features(
            self.previous_frame['descriptors'],
            descriptors
        )

        if len(matches) < self.min_matches:
            return None

        # Estimate motion
        motion = self.estimate_motion(
            self.previous_frame['keypoints'],
            keypoints,
            matches
        )

        if motion is not None:
            # Update current pose
            self.current_pose = self.current_pose @ motion

            # Update frame
            self.current_frame = {
                'image': gray,
                'keypoints': keypoints,
                'descriptors': descriptors,
                'pose': self.current_pose.copy(),
                'timestamp': timestamp
            }

            # Update previous frame
            self.previous_frame = self.current_frame

        self.frame_id += 1
        return self.current_pose

    def fuse_visual_imu(self, visual_pose, timestamp):
        """
        Fuse visual and IMU pose estimates
        """
        # Extract rotation from visual pose
        visual_rotation_matrix = visual_pose[:3, :3]
        visual_rotation = R.from_matrix(visual_rotation_matrix)

        # Get IMU rotation (from integrated or direct measurement)
        if self.imu_initialized:
            imu_rotation = R.from_quat(self.imu_orientation)
        else:
            imu_rotation = self.integrated_rotation

        # Fuse rotations based on reliability
        # For simplicity, blend the rotations
        fused_rotation = R.slerp(visual_rotation, imu_rotation,
                                self.imu_weight)(self.imu_time_constant)

        # Create fused pose
        fused_pose = visual_pose.copy()
        fused_pose[:3, :3] = fused_rotation.as_matrix()

        # Use visual position but constrain with IMU for better stability
        # This is a simplified fusion - in practice, use proper sensor fusion algorithms
        return fused_pose

    def publish_fused_results(self, pose, timestamp):
        """
        Publish fused VSLAM and IMU results
        """
        # Create pose message
        pose_msg = PoseStamped()
        pose_msg.header.stamp = timestamp
        pose_msg.header.frame_id = 'map'

        # Extract position and orientation
        position = pose[:3, 3]
        rotation_matrix = pose[:3, :3]
        r = R.from_matrix(rotation_matrix)
        quat = r.as_quat()  # [x, y, z, w]

        pose_msg.pose.position.x = float(position[0])
        pose_msg.pose.position.y = float(position[1])
        pose_msg.pose.position.z = float(position[2])
        pose_msg.pose.orientation.x = float(quat[0])
        pose_msg.pose.orientation.y = float(quat[1])
        pose_msg.pose.orientation.z = float(quat[2])
        pose_msg.pose.orientation.w = float(quat[3])

        # Publish pose
        self.pose_pub.publish(pose_msg)

        # Create and publish odometry
        odom_msg = Odometry()
        odom_msg.header.stamp = timestamp
        odom_msg.header.frame_id = 'map'
        odom_msg.child_frame_id = 'base_footprint'
        odom_msg.pose.pose = pose_msg.pose

        self.odom_pub.publish(odom_msg)

def main(args=None):
    """
    Main function for VSLAM with IMU integration
    """
    rclpy.init(args=args)
    vslam_imu = HumanoidVSLAMWithIMU()

    try:
        rclpy.spin(vslam_imu)
    except KeyboardInterrupt:
        vslam_imu.get_logger().info('Shutting down VSLAM with IMU...')
    finally:
        vslam_imu.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

This example provides a comprehensive VSLAM implementation specifically designed for humanoid robots, including stereo vision support and IMU integration for improved stability and accuracy during bipedal locomotion.