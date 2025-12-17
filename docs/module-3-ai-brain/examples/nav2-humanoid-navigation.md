# Nav2 Configuration Examples for Humanoid Robots

## Overview

This example demonstrates Nav2 configuration specifically tailored for humanoid robots. Humanoid robots have unique navigation requirements compared to wheeled robots, including bipedal locomotion, different kinematics, and specific safety considerations.

## Complete Nav2 Configuration for Humanoid Robots

### 1. Main Nav2 Launch File

```python
# humanoid_nav2_bringup/launch/humanoid_navigation.launch.py
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription
from launch.conditions import IfCondition
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare

def generate_launch_description():
    # Launch arguments
    use_sim_time = LaunchConfiguration('use_sim_time')
    autostart = LaunchConfiguration('autostart')
    params_file = LaunchConfiguration('params_file')
    use_composition = LaunchConfiguration('use_composition')
    use_respawn = LaunchConfiguration('use_respawn')

    # Paths
    pkg_nav2_bringup = FindPackageShare('nav2_bringup')
    pkg_humanoid_nav2 = FindPackageShare('humanoid_nav2_bringup')

    # Declare launch arguments
    declare_use_sim_time_cmd = DeclareLaunchArgument(
        'use_sim_time',
        default_value='false',
        description='Use simulation (Gazebo) clock if true'
    )

    declare_autostart_cmd = DeclareLaunchArgument(
        'autostart',
        default_value='true',
        description='Automatically startup the nav2 stack'
    )

    declare_params_file_cmd = DeclareLaunchArgument(
        'params_file',
        default_value=PathJoinSubstitution([pkg_humanoid_nav2, 'params', 'humanoid_nav2_params.yaml']),
        description='Full path to the ROS2 parameters file to use for all launched nodes'
    )

    declare_use_composition_cmd = DeclareLaunchArgument(
        'use_composition',
        default_value='False',
        description='Whether to use composed bringup'
    )

    declare_use_respawn_cmd = DeclareLaunchArgument(
        'use_respawn',
        default_value='False',
        description='Whether to respawn if a node crashes'
    )

    # Map server
    map_server_params = {
        'use_sim_time': use_sim_time,
        'yaml_filename': PathJoinSubstitution([pkg_humanoid_nav2, 'maps', 'humanoid_world.yaml'])
    }

    map_server = Node(
        package='nav2_map_server',
        executable='map_server',
        parameters=[map_server_params],
        output='screen'
    )

    # Local costmap
    local_costmap_params = {
        'use_sim_time': use_sim_time,
        'yaml_filename': PathJoinSubstitution([pkg_humanoid_nav2, 'params', 'local_costmap_params.yaml'])
    }

    local_costmap = Node(
        package='nav2_costmap_2d',
        executable='nav2_costmap_2d',
        parameters=[local_costmap_params],
        output='screen'
    )

    # Global costmap
    global_costmap_params = {
        'use_sim_time': use_sim_time,
        'yaml_filename': PathJoinSubstitution([pkg_humanoid_nav2, 'params', 'global_costmap_params.yaml'])
    }

    global_costmap = Node(
        package='nav2_costmap_2d',
        executable='nav2_costmap_2d',
        parameters=[global_costmap_params],
        output='screen'
    )

    # Planner server
    planner_server_params = {
        'use_sim_time': use_sim_time,
        'planner_plugin': 'nav2_navfn_planner/NavfnPlanner',
        'planner_plugin_id': 'NavfnPlanner'
    }

    planner_server = Node(
        package='nav2_planner',
        executable='nav2_planner',
        parameters=[planner_server_params],
        output='screen'
    )

    # Controller server
    controller_server_params = {
        'use_sim_time': use_sim_time,
        'controller_frequency': 20.0,
        'min_x_velocity_threshold': 0.001,
        'min_y_velocity_threshold': 0.001,
        'min_theta_velocity_threshold': 0.001,
        'progress_checker_plugin': 'nav2_progress_checker/ProgressChecker',
        'goal_checker_plugin': 'nav2_goal_checker/GoalChecker',
        'controller_plugins': ['FollowPath'],
        'FollowPath.type': 'nav2_regulated_pure_pursuit_controller/RegulatedPurePursuitController'
    }

    controller_server = Node(
        package='nav2_controller',
        executable='nav2_controller',
        parameters=[controller_server_params],
        output='screen'
    )

    # Behavior tree node
    bt_navigator_params = {
        'use_sim_time': use_sim_time,
        'global_frame': 'map',
        'robot_base_frame': 'base_link',
        'odom_topic': '/odom',
        'bt_loop_duration': 10,
        'default_server_timeout': 20,
        'enable_groot_monitoring': True,
        'groot_zmq_publisher_port': 1666,
        'groot_zmq_server_port': 1667,
        'default_nav_through_poses_bt_xml': PathJoinSubstitution(
            [pkg_nav2_bringup, 'behavior_trees', 'navigate_w_replanning_and_recovery.xml']
        ),
        'default_nav_to_pose_bt_xml': PathJoinSubstitution(
            [pkg_nav2_bringup, 'behavior_trees', 'navigate_w_replanning_and_recovery.xml']
        ),
        'attach_service_name': 'NavigateToPose',
        'navigate_through_poses_service_name': 'NavigateThroughPoses',
        'navigate_to_pose_service_name': 'NavigateToPose'
    }

    bt_navigator = Node(
        package='nav2_bt_navigator',
        executable='nav2_bt_navigator',
        parameters=[bt_navigator_params],
        output='screen'
    )

    # Lifecycle manager
    lifecycle_nodes = [
        'map_server',
        'local_costmap',
        'global_costmap',
        'planner_server',
        'controller_server',
        'bt_navigator'
    ]

    lifecycle_manager = Node(
        package='nav2_lifecycle_manager',
        executable='lifecycle_manager',
        name='lifecycle_manager_navigation',
        parameters=[{'use_sim_time': use_sim_time},
                    {'autostart': autostart},
                    {'node_names': lifecycle_nodes}],
        output='screen'
    )

    # Return the launch description
    return LaunchDescription([
        declare_use_sim_time_cmd,
        declare_autostart_cmd,
        declare_params_file_cmd,
        declare_use_composition_cmd,
        declare_use_respawn_cmd,
        map_server,
        local_costmap,
        global_costmap,
        planner_server,
        controller_server,
        bt_navigator,
        lifecycle_manager
    ])
```

### 2. Main Nav2 Parameters File

```yaml
# humanoid_nav2_bringup/params/humanoid_nav2_params.yaml
amcl:
  ros__parameters:
    use_sim_time: False
    alpha1: 0.2
    alpha2: 0.2
    alpha3: 0.2
    alpha4: 0.2
    alpha5: 0.2
    base_frame_id: "base_footprint"
    beam_skip_distance: 0.5
    beam_skip_error_threshold: 0.9
    beam_skip_threshold: 0.3
    do_beamskip: false
    global_frame_id: "map"
    lambda_short: 0.1
    laser_likelihood_max_dist: 2.0
    laser_max_range: 100.0
    laser_min_range: -1.0
    laser_model_type: "likelihood_field"
    max_beams: 60
    max_particles: 2000
    min_particles: 500
    odom_frame_id: "odom"
    pf_err: 0.05
    pf_z: 0.99
    recovery_alpha_fast: 0.0
    recovery_alpha_slow: 0.0
    resample_interval: 1
    robot_model_type: "nav2_amcl::DifferentialMotionModel"
    save_pose_rate: 0.5
    scan_topic: scan
    sigma_hit: 0.2
    tf_broadcast: true
    transform_tolerance: 1.0
    update_min_a: 0.2
    update_min_d: 0.25
    z_hit: 0.5
    z_max: 0.05
    z_rand: 0.5
    z_short: 0.05
    set_initial_pose: true
    initial_pose:
      x: 0.0
      y: 0.0
      z: 0.0
      yaw: 0.0

amcl_map_client:
  ros__parameters:
    use_sim_time: False

amcl_rclcpp_node:
  ros__parameters:
    use_sim_time: False

bt_navigator:
  ros__parameters:
    use_sim_time: False
    global_frame: map
    robot_base_frame: base_footprint
    odom_topic: /odom
    bt_loop_duration: 10
    default_server_timeout: 20
    enable_groot_monitoring: True
    groot_zmq_publisher_port: 1666
    groot_zmq_server_port: 1667
    default_nav_through_poses_bt_xml: "navigate_w_replanning_and_recovery.xml"
    default_nav_to_pose_bt_xml: "navigate_w_replanning_and_recovery.xml"
    plugin_lib_names:
    - nav2_compute_path_to_pose_action_bt_node
    - nav2_compute_path_through_poses_action_bt_node
    - nav2_smooth_path_action_bt_node
    - nav2_follow_path_action_bt_node
    - nav2_spin_action_bt_node
    - nav2_wait_action_bt_node
    - nav2_assisted_teleop_action_bt_node
    - nav2_back_up_action_bt_node
    - nav2_drive_on_heading_bt_node
    - nav2_clear_costmap_service_bt_node
    - nav2_is_stuck_condition_bt_node
    - nav2_goal_reached_condition_bt_node
    - nav2_goal_updated_condition_bt_node
    - nav2_globally_updated_goal_condition_bt_node
    - nav2_is_path_valid_condition_bt_node
    - nav2_initial_pose_received_condition_bt_node
    - nav2_reinitialize_global_localization_service_bt_node
    - nav2_rate_controller_bt_node
    - nav2_distance_controller_bt_node
    - nav2_speed_controller_bt_node
    - nav2_truncate_path_action_bt_node
    - nav2_truncate_path_local_action_bt_node
    - nav2_goal_updater_node_bt_node
    - nav2_recovery_node_bt_node
    - nav2_pipeline_sequence_bt_node
    - nav2_round_robin_node_bt_node
    - nav2_transform_available_condition_bt_node
    - nav2_time_expired_condition_bt_node
    - nav2_path_expiring_timer_condition
    - nav2_distance_traveled_condition_bt_node
    - nav2_single_trigger_bt_node
    - nav2_is_battery_low_condition_bt_node
    - nav2_navigate_through_poses_action_bt_node
    - nav2_navigate_to_pose_action_bt_node
    - nav2_remove_passed_goals_action_bt_node
    - nav2_planner_selector_bt_node
    - nav2_controller_selector_bt_node
    - nav2_goal_checker_selector_bt_node
    - nav2_controller_cancel_bt_node
    - nav2_path_longer_on_approach_bt_node
    - nav2_wait_cancel_bt_node
    - nav2_spin_cancel_bt_node
    - nav2_back_up_cancel_bt_node
    - nav2_assisted_teleop_cancel_bt_node
    - nav2_drive_on_heading_cancel_bt_node

bt_navigator_rclcpp_node:
  ros__parameters:
    use_sim_time: False

controller_server:
  ros__parameters:
    use_sim_time: False
    controller_frequency: 20.0
    min_x_velocity_threshold: 0.001
    min_y_velocity_threshold: 0.001
    min_theta_velocity_threshold: 0.001
    progress_checker_plugin: "progress_checker"
    goal_checker_plugin: "goal_checker"
    controller_plugins: ["FollowPath"]

    # Humanoid-specific controller configuration
    FollowPath:
      plugin: "nav2_regulated_pure_pursuit_controller/RegulatedPurePursuitController"
      desired_linear_vel: 0.3  # Slower for humanoid stability
      lookahead_dist: 0.6
      min_lookahead_dist: 0.3
      max_lookahead_dist: 0.9
      lookahead_time: 1.5
      rotate_to_heading_angular_vel: 1.0
      max_angular_accel: 3.2
      max_linear_accel: 1.5
      goal_dist_tol: 0.25  # Tighter tolerance for humanoid precision
      xy_goal_tolerance: 0.25
      trans_stopped_velocity: 0.25
      short_circuit_trajectory: True
      use_velocity_scaled_lookahead_dist: True
      min_approach_linear_velocity: 0.05
      approach_velocity_scaling_dist: 0.5
      use_interpolation: True

controller_server_rclcpp_node:
  ros__parameters:
    use_sim_time: False

local_costmap:
  ros__parameters:
    use_sim_time: False
    global_frame: odom
    robot_base_frame: base_footprint
    update_frequency: 5.0
    publish_frequency: 2.0
    static_map: false
    rolling_window: true
    width: 6
    height: 6
    resolution: 0.05
    robot_radius: 0.35  # Humanoid radius
    plugins: ["voxel_layer", "inflation_layer"]
    inflation_layer:
      plugin: "nav2_costmap_2d::InflationLayer"
      cost_scaling_factor: 3.0
      inflation_radius: 0.55
    voxel_layer:
      plugin: "nav2_costmap_2d::VoxelLayer"
      enabled: True
      publish_voxel_map: True
      origin_z: 0.0
      z_resolution: 0.2
      z_voxels: 8
      max_obstacle_height: 2.0
      mark_threshold: 0
      observation_sources: scan
      scan:
        topic: /scan
        max_obstacle_height: 2.0
        clearing: True
        marking: True
        data_type: "LaserScan"
        raytrace_max_range: 3.0
        raytrace_min_range: 0.0
        obstacle_max_range: 2.5
        obstacle_min_range: 0.0
    always_send_full_costmap: True

global_costmap:
  ros__parameters:
    use_sim_time: False
    global_frame: map
    robot_base_frame: base_footprint
    update_frequency: 1.0
    publish_frequency: 1.0
    static_map: true
    rolling_window: false
    resolution: 0.05
    robot_radius: 0.35  # Humanoid radius
    plugins: ["static_layer", "obstacle_layer", "inflation_layer"]
    obstacle_layer:
      plugin: "nav2_costmap_2d::ObstacleLayer"
      enabled: True
      observation_sources: scan
      scan:
        topic: /scan
        max_obstacle_height: 2.0
        clearing: True
        marking: True
        data_type: "LaserScan"
        raytrace_max_range: 3.0
        raytrace_min_range: 0.0
        obstacle_max_range: 2.5
        obstacle_min_range: 0.0
    static_layer:
      plugin: "nav2_costmap_2d::StaticLayer"
      map_subscribe_transient_local: True
    inflation_layer:
      plugin: "nav2_costmap_2d::InflationLayer"
      cost_scaling_factor: 3.0
      inflation_radius: 0.55
    always_send_full_costmap: True

planner_server:
  ros__parameters:
    use_sim_time: False
    planner_plugins: ["GridBased"]
    GridBased:
      plugin: "nav2_navfn_planner/NavfnPlanner"
      tolerance: 0.5
      use_astar: false
      allow_unknown: true

planner_server_rclcpp_node:
  ros__parameters:
    use_sim_time: False

recoveries_server:
  ros__parameters:
    costmap_topic: local_costmap/costmap_raw
    footprint_topic: local_costmap/published_footprint
    cycle_frequency: 10.0
    recovery_plugins: ["spin", "backup", "wait"]
    spin:
      plugin: "nav2_recoveries/Spin"
      sim_frequency: 20
      linear_x_max_vel: 0.0
      linear_y_max_vel: 0.0
      angular_max_vel: 1.0
      tolerance: 1.57
      sampling_interval: 0.05
    backup:
      plugin: "nav2_recoveries/BackUp"
      sim_frequency: 20
      linear_x_max_vel: 0.05  # Very slow backup for humanoid safety
      linear_x_min_vel: 0.025
      linear_y_max_vel: 0.0
      angular_max_vel: 0.0
      tolerance: 0.15
      sampling_interval: 0.05
    wait:
      plugin: "nav2_recoveries/Wait"
      sim_frequency: 20
      duration: 5

robot_state_publisher:
  ros__parameters:
    use_sim_time: False
```

### 3. Humanoid-Specific Costmap Configuration

```yaml
# humanoid_nav2_bringup/params/local_costmap_params.yaml
local_costmap:
  ros__parameters:
    update_frequency: 5.0
    publish_frequency: 2.0
    global_frame: odom
    robot_base_frame: base_footprint
    use_sim_time: False
    rolling_window: true
    width: 6.0
    height: 6.0
    resolution: 0.05
    robot_radius: 0.35  # Radius for circular footprint
    plugins:
      - {name: static_layer, type: "nav2_costmap_2d::StaticLayer"}
      - {name: obstacle_layer, type: "nav2_costmap_2d::ObstacleLayer"}
      - {name: voxel_layer, type: "nav2_costmap_2d::VoxelLayer"}
      - {name: inflation_layer, type: "nav2_costmap_2d::InflationLayer"}

    static_layer:
      map_subscribe_transient_local: True

    obstacle_layer:
      enabled: True
      observation_sources: scan
      scan:
        topic: /scan
        max_obstacle_height: 2.0
        clearing: True
        marking: True
        data_type: "LaserScan"
        raytrace_max_range: 3.0
        raytrace_min_range: 0.0
        obstacle_max_range: 2.5
        obstacle_min_range: 0.0

    voxel_layer:
      enabled: True
      publish_voxel_map: True
      origin_z: 0.0
      z_resolution: 0.2
      z_voxels: 8
      max_obstacle_height: 2.0
      mark_threshold: 0
      observation_sources: scan
      scan:
        topic: /scan
        max_obstacle_height: 2.0
        clearing: True
        marking: True
        data_type: "LaserScan"
        raytrace_max_range: 3.0
        raytrace_min_range: 0.0
        obstacle_max_range: 2.5
        obstacle_min_range: 0.0

    inflation_layer:
      enabled: True
      cost_scaling_factor: 3.0
      inflation_radius: 0.55
      inflate_unknown: false

    always_send_full_costmap: True
```

## Humanoid-Specific Navigation Controller

```python
# humanoid_nav2_bringup/scripts/humanoid_navigation_controller.py
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from geometry_msgs.msg import Twist, PoseStamped, Point
from nav_msgs.msg import Odometry
from sensor_msgs.msg import LaserScan
from tf2_ros import TransformListener, Buffer
from tf2_geometry_msgs import do_transform_point
import tf2_py as tf2
import math
import numpy as np
from builtin_interfaces.msg import Duration

class HumanoidNavigationController(Node):
    """
    Navigation controller specifically designed for humanoid robots
    with stability and safety considerations
    """
    def __init__(self):
        super().__init__('humanoid_navigation_controller')

        # Publishers and subscribers
        self.cmd_vel_pub = self.create_publisher(Twist, 'cmd_vel', 10)
        self.odom_sub = self.create_subscription(Odometry, 'odom', self.odom_callback, 10)
        self.scan_sub = self.create_subscription(LaserScan, 'scan', self.scan_callback, 10)

        # TF listener for transforms
        self.tf_buffer = Buffer()
        self.tf_listener = TransformListener(self.tf_buffer, self)

        # Navigation state
        self.current_pose = None
        self.target_pose = None
        self.current_velocity = Twist()
        self.scan_data = None

        # Humanoid-specific parameters
        self.max_linear_velocity = 0.3  # m/s - slower for stability
        self.max_angular_velocity = 0.5  # rad/s
        self.min_linear_velocity = 0.05  # m/s - minimum for movement
        self.min_angular_velocity = 0.05  # rad/s
        self.safety_distance = 0.4  # m - maintain distance from obstacles
        self.stability_threshold = 0.1  # rad - max angular deviation for stability

        # PID controller parameters
        self.linear_kp = 1.0
        self.angular_kp = 2.0
        self.linear_tolerance = 0.1  # m
        self.angular_tolerance = 0.1  # rad

        # Timer for control loop
        self.control_timer = self.create_timer(0.05, self.control_loop)  # 20 Hz

        self.get_logger().info('Humanoid Navigation Controller initialized')

    def odom_callback(self, msg):
        """Callback for odometry data"""
        self.current_pose = msg.pose.pose
        self.current_velocity = msg.twist.twist

    def scan_callback(self, msg):
        """Callback for laser scan data"""
        self.scan_data = msg

    def set_target_pose(self, x, y, theta):
        """Set target pose for navigation"""
        target = PoseStamped()
        target.header.stamp = self.get_clock().now().to_msg()
        target.header.frame_id = 'map'
        target.pose.position.x = x
        target.pose.position.y = y
        target.pose.position.z = 0.0
        # Convert theta to quaternion (simplified)
        target.pose.orientation.z = math.sin(theta / 2.0)
        target.pose.orientation.w = math.cos(theta / 2.0)

        self.target_pose = target

    def control_loop(self):
        """Main control loop for humanoid navigation"""
        if self.current_pose is None or self.target_pose is None:
            return

        # Calculate error to target
        error_x = self.target_pose.pose.position.x - self.current_pose.position.x
        error_y = self.target_pose.pose.position.y - self.current_pose.position.y
        error_distance = math.sqrt(error_x**2 + error_y**2)

        # Calculate target angle
        target_angle = math.atan2(error_y, error_x)
        current_yaw = self.get_yaw_from_quaternion(self.current_pose.orientation)
        angle_error = self.normalize_angle(target_angle - current_yaw)

        # Safety checks
        if self.is_path_clear():
            # Calculate velocities using PID-like approach
            linear_vel = min(self.linear_kp * error_distance, self.max_linear_velocity)
            angular_vel = min(self.angular_kp * angle_error, self.max_angular_velocity)

            # Apply minimum velocities to ensure movement
            if abs(linear_vel) < self.min_linear_velocity and error_distance > self.linear_tolerance:
                linear_vel = self.min_linear_velocity if linear_vel > 0 else -self.min_linear_velocity
            if abs(angular_vel) < self.min_angular_velocity and abs(angle_error) > self.angular_tolerance:
                angular_vel = self.min_angular_velocity if angular_vel > 0 else -self.min_angular_velocity

            # Check if we've reached the target
            if error_distance < self.linear_tolerance and abs(angle_error) < self.angular_tolerance:
                linear_vel = 0.0
                angular_vel = 0.0
                self.get_logger().info('Target reached!')
        else:
            # Emergency stop if path is not clear
            linear_vel = 0.0
            angular_vel = 0.0
            self.get_logger().warn('Path is not clear, stopping!')

        # Create and publish velocity command
        cmd_vel = Twist()
        cmd_vel.linear.x = linear_vel
        cmd_vel.angular.z = angular_vel

        self.cmd_vel_pub.publish(cmd_vel)

    def is_path_clear(self):
        """Check if the path ahead is clear of obstacles"""
        if self.scan_data is None:
            return True  # Assume clear if no data

        # Check forward-looking range (e.g., 45 degrees each side of front)
        front_ranges = self.scan_data.ranges[
            len(self.scan_data.ranges)//2 - 45 : len(self.scan_data.ranges)//2 + 45
        ]

        # Filter out invalid ranges
        valid_ranges = [r for r in front_ranges if r > 0 and not math.isinf(r) and not math.isnan(r)]

        if not valid_ranges:
            return True

        # Check if any obstacle is too close
        min_range = min(valid_ranges) if valid_ranges else float('inf')
        return min_range > self.safety_distance

    def get_yaw_from_quaternion(self, quat):
        """Extract yaw angle from quaternion"""
        siny_cosp = 2 * (quat.w * quat.z + quat.x * quat.y)
        cosy_cosp = 1 - 2 * (quat.y * quat.y + quat.z * quat.z)
        return math.atan2(siny_cosp, cosy_cosp)

    def normalize_angle(self, angle):
        """Normalize angle to [-pi, pi] range"""
        while angle > math.pi:
            angle -= 2.0 * math.pi
        while angle < -math.pi:
            angle += 2.0 * math.pi
        return angle

def main(args=None):
    rclpy.init(args=args)
    controller = HumanoidNavigationController()

    # Example: Set a target
    controller.set_target_pose(2.0, 1.0, 0.0)

    try:
        rclpy.spin(controller)
    except KeyboardInterrupt:
        controller.get_logger().info('Shutting down humanoid navigation controller...')
    finally:
        # Stop the robot
        stop_cmd = Twist()
        controller.cmd_vel_pub.publish(stop_cmd)
        controller.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Behavior Tree Custom Nodes for Humanoid Navigation

```python
# humanoid_nav2_bringup/behavior_trees/humanoid_navigate_w_replanning_and_recovery.xml
<root main_tree_to_execute="MainTree">
    <BehaviorTree ID="MainTree">
        <PipelineSequence name="NavigateWithReplanning">
            <RateController hz="1.0">
                <RecoveryNode number_of_retries="6" name="NavigateRecovery">
                    <PipelineSequence name="NavigateWithReplanning">
                        <RateController hz="2.0">
                            <ComputePathToPose goal="{goal}" path="{path}" planner_id="GridBased"/>
                        </RateController>
                        <RecoveryNode number_of_retries="1" name="FollowPathRecovery">
                            <FollowPath path="{path}" controller_id="FollowPath"/>
                            <ReactiveFallback name="FollowPathRecoveryFallback">
                                <GoalReached goal="{goal}" tolerance="0.25"/>
                                <ClearEntireCostmap name="ClearLocalCostmap" service_name="local_costmap/clear_entirely_local_costmap"/>
                            </ReactiveFallback>
                        </RecoveryNode>
                        <ReactiveFallback name="RecoveryFallback">
                            <GoalReached goal="{goal}" tolerance="0.25"/>
                            <RecoveryNode number_of_retries="3" name="LocalRecovery">
                                <ClearEntireCostmap name="ClearLocalCostmap" service_name="local_costmap/clear_entirely_local_costmap"/>
                                <Spin spin_dist="1.57"/>
                            </RecoveryNode>
                        </ReactiveFallback>
                    </PipelineSequence>
                    <ReactiveFallback name="GlobalRecovery">
                        <GoalReached goal="{goal}" tolerance="0.25"/>
                        <RecoveryNode number_of_retries="2" name="GlobalRecovery">
                            <ClearEntireCostmap name="ClearGlobalCostmap" service_name="global_costmap/clear_entirely_global_costmap"/>
                            <BackUp backup_dist="0.15" backup_speed="0.05"/>  <!-- Slow backup for humanoid safety -->
                        </RecoveryNode>
                    </ReactiveFallback>
                </RecoveryNode>
            </RateController>
        </PipelineSequence>
    </BehaviorTree>
</root>
```

## Humanoid-Specific Recovery Behaviors

```python
# humanoid_nav2_bringup/scripts/humanoid_recovery_behaviors.py
#!/usr/bin/env python3

import rclpy
from rclpy.action import ActionServer
from rclpy.node import Node
from geometry_msgs.msg import Twist
from std_msgs.msg import String
from sensor_msgs.msg import LaserScan
import math
import time

class HumanoidRecoveryBehaviors(Node):
    """
    Custom recovery behaviors specifically designed for humanoid robots
    """
    def __init__(self):
        super().__init__('humanoid_recovery_behaviors')

        # Publisher for velocity commands
        self.cmd_vel_pub = self.create_publisher(Twist, 'cmd_vel', 10)
        self.scan_sub = self.create_subscription(LaserScan, 'scan', self.scan_callback, 10)

        # Recovery behavior parameters
        self.backup_speed = 0.05  # Very slow for safety
        self.backup_distance = 0.15  # Small distance for stability
        self.spin_speed = 0.5  # Moderate spin speed
        self.wait_duration = 3.0  # Wait time in seconds

        self.scan_data = None

        self.get_logger().info('Humanoid Recovery Behaviors initialized')

    def scan_callback(self, msg):
        """Update scan data"""
        self.scan_data = msg

    def backup_behavior(self):
        """
        Safe backup behavior for humanoid robots
        """
        self.get_logger().info('Executing safe backup behavior')

        # Calculate number of steps based on distance and time step
        backup_time = self.backup_distance / self.backup_speed
        steps = int(backup_time / 0.1)  # 10 Hz control rate

        cmd_vel = Twist()
        cmd_vel.linear.x = -self.backup_speed  # Negative for backward
        cmd_vel.angular.z = 0.0

        for i in range(steps):
            # Check if path is clear behind us
            if not self.is_path_clear_behind():
                self.get_logger().warn('Path behind is not clear, stopping backup')
                break

            self.cmd_vel_pub.publish(cmd_vel)
            time.sleep(0.1)

        # Stop the robot
        cmd_vel.linear.x = 0.0
        self.cmd_vel_pub.publish(cmd_vel)

    def spin_behavior(self, spin_angle=math.pi):
        """
        Spin behavior for humanoid robots
        """
        self.get_logger().info('Executing spin behavior')

        # Calculate number of steps
        spin_time = spin_angle / self.spin_speed
        steps = int(spin_time / 0.1)  # 10 Hz control rate

        cmd_vel = Twist()
        cmd_vel.linear.x = 0.0
        cmd_vel.angular.z = self.spin_speed

        for i in range(steps):
            # Check if spinning is safe
            if not self.is_spin_safe():
                self.get_logger().warn('Spinning is not safe, stopping')
                break

            self.cmd_vel_pub.publish(cmd_vel)
            time.sleep(0.1)

        # Stop the robot
        cmd_vel.angular.z = 0.0
        self.cmd_vel_pub.publish(cmd_vel)

    def wait_behavior(self):
        """
        Wait behavior to allow environment to clear
        """
        self.get_logger().info(f'Executing wait behavior for {self.wait_duration} seconds')

        cmd_vel = Twist()
        cmd_vel.linear.x = 0.0
        cmd_vel.angular.z = 0.0
        self.cmd_vel_pub.publish(cmd_vel)  # Ensure robot is stopped

        time.sleep(self.wait_duration)

    def is_path_clear_behind(self):
        """
        Check if path behind the robot is clear
        """
        if self.scan_data is None:
            return True

        # Check rear-facing range (e.g., 90 degrees at the back)
        rear_start = len(self.scan_data.ranges) // 4  # 90 degrees from front
        rear_end = 3 * len(self.scan_data.ranges) // 4  # 270 degrees from front
        rear_ranges = self.scan_data.ranges[rear_start:rear_end]

        # Filter out invalid ranges
        valid_ranges = [r for r in rear_ranges if r > 0 and not math.isinf(r) and not math.isnan(r)]

        if not valid_ranges:
            return True

        min_range = min(valid_ranges) if valid_ranges else float('inf')
        return min_range > 0.3  # 30cm safety margin

    def is_spin_safe(self):
        """
        Check if spinning is safe based on surrounding obstacles
        """
        if self.scan_data is None:
            return True

        # Check all directions for obstacles during spin
        valid_ranges = [r for r in self.scan_data.ranges if r > 0 and not math.isinf(r) and not math.isnan(r)]

        if not valid_ranges:
            return True

        min_range = min(valid_ranges) if valid_ranges else float('inf')
        return min_range > 0.4  # 40cm safety margin during spin

def main(args=None):
    rclpy.init(args=args)
    recovery_behaviors = HumanoidRecoveryBehaviors()

    # Example usage of recovery behaviors
    try:
        # Wait a bit for scan data to arrive
        time.sleep(1.0)

        # Execute backup behavior
        recovery_behaviors.backup_behavior()

        # Wait before next behavior
        time.sleep(1.0)

        # Execute spin behavior
        recovery_behaviors.spin_behavior(math.pi/2)  # 90 degrees

        # Wait before next behavior
        time.sleep(1.0)

        # Execute wait behavior
        recovery_behaviors.wait_behavior()

    except KeyboardInterrupt:
        recovery_behaviors.get_logger().info('Shutting down recovery behaviors...')
    finally:
        # Stop the robot
        stop_cmd = Twist()
        recovery_behaviors.cmd_vel_pub.publish(stop_cmd)
        recovery_behaviors.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

This comprehensive example provides complete Nav2 configuration files and custom controllers specifically designed for humanoid robot navigation, including safety considerations, appropriate velocity limits, and specialized recovery behaviors for bipedal locomotion.