# Tutorial: Sensor Plugin Configuration for Realistic Simulation

This tutorial guides you through configuring realistic sensor plugins in Gazebo for humanoid robot simulation, focusing on LiDAR, camera, and IMU sensors with proper noise models and parameters.

## Prerequisites

Before starting this tutorial, ensure you have:
- Completed the "Gazebo Installation and Setup" tutorial
- Basic understanding of URDF/SDF formats
- ROS 2 workspace with Gazebo integration working

## Learning Objectives

By the end of this tutorial, you will be able to:
- Configure LiDAR sensors with realistic parameters in Gazebo
- Set up camera sensors with appropriate noise models
- Configure IMU sensors for humanoid balance applications
- Validate sensor data quality and realism
- Create custom sensor configurations for specific applications

## Understanding Gazebo Sensor Plugins

### Sensor Types Overview

Gazebo provides several types of sensor plugins:
- **Ray/LiDAR sensors**: For distance measurement and mapping
- **Camera sensors**: For visual perception and object recognition
- **IMU sensors**: For orientation and acceleration measurement
- **Force/Torque sensors**: For contact detection and manipulation
- **GPS sensors**: For absolute positioning (in outdoor scenarios)

## Configuring LiDAR Sensors

### 1. Creating a Humanoid Robot with LiDAR

First, let's create a URDF file with a LiDAR sensor. Create the directory:

```bash
mkdir -p ~/ros2_ws/src/gazebo_test_pkg/urdf
```

Create `~/ros2_ws/src/gazebo_test_pkg/urdf/humanoid_with_lidar.urdf`:

```xml
<?xml version="1.0"?>
<robot name="humanoid_with_lidar">
  <!-- Base Link -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.3 0.2 0.1"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.3 0.2 0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="5.0"/>
      <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/>
    </inertial>
  </link>

  <!-- Torso -->
  <link name="torso">
    <visual>
      <geometry>
        <box size="0.2 0.1 0.4"/>
      </geometry>
      <material name="red">
        <color rgba="1 0 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.2 0.1 0.4"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="3.0"/>
      <inertia ixx="0.05" ixy="0" ixz="0" iyy="0.05" iyz="0" izz="0.05"/>
    </inertial>
  </link>

  <joint name="base_to_torso" type="fixed">
    <parent link="base_link"/>
    <child link="torso"/>
    <origin xyz="0 0 0.25" rpy="0 0 0"/>
  </joint>

  <!-- Head with LiDAR -->
  <link name="head">
    <visual>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
      <material name="white">
        <color rgba="1 1 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <inertia ixx="0.004" ixy="0" ixz="0" iyy="0.004" iyz="0" izz="0.004"/>
    </inertial>
  </link>

  <joint name="torso_to_head" type="fixed">
    <parent link="torso"/>
    <child link="head"/>
    <origin xyz="0 0 0.25" rpy="0 0 0"/>
  </joint>

  <!-- LiDAR Mount -->
  <link name="lidar_mount">
    <visual>
      <geometry>
        <cylinder length="0.02" radius="0.05"/>
      </geometry>
      <material name="black">
        <color rgba="0.1 0.1 0.1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.02" radius="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.1"/>
      <inertia ixx="0.0001" ixy="0" ixz="0" iyy="0.0001" iyz="0" izz="0.0002"/>
    </inertial>
  </link>

  <joint name="head_to_lidar_mount" type="fixed">
    <parent link="head"/>
    <child link="lidar_mount"/>
    <origin xyz="0.05 0 0" rpy="0 0 0"/>
  </joint>

  <!-- LiDAR Sensor -->
  <link name="laser_link">
    <inertial>
      <mass value="0.1"/>
      <origin xyz="0 0 0" rpy="0 0 0"/>
      <inertia ixx="1e-6" ixy="0" ixz="0" iyy="1e-6" iyz="0" izz="1e-6"/>
    </inertial>
  </link>

  <joint name="lidar_mount_to_laser" type="fixed">
    <parent link="lidar_mount"/>
    <child link="laser_link"/>
    <origin xyz="0 0 0.01" rpy="0 0 0"/>
  </joint>

  <!-- Gazebo plugin for LiDAR -->
  <gazebo reference="laser_link">
    <sensor name="laser_sensor" type="ray">
      <always_on>true</always_on>
      <update_rate>10</update_rate>
      <ray>
        <scan>
          <horizontal>
            <samples>720</samples>
            <resolution>1</resolution>
            <min_angle>-3.14159</min_angle>
            <max_angle>3.14159</max_angle>
          </horizontal>
        </scan>
        <range>
          <min>0.1</min>
          <max>30.0</max>
          <resolution>0.01</resolution>
        </range>
        <noise>
          <type>gaussian</type>
          <mean>0.0</mean>
          <stddev>0.01</stddev>  <!-- 1cm standard deviation -->
        </noise>
      </ray>
      <plugin name="laser_controller" filename="libgazebo_ros_ray_sensor.so">
        <ros>
          <namespace>/humanoid_robot</namespace>
          <remapping>~/out:=scan</remapping>
        </ros>
        <output_type>sensor_msgs/LaserScan</output_type>
        <frame_name>laser_link</frame_name>
      </plugin>
    </sensor>
  </gazebo>

  <!-- Gazebo plugins for visualization -->
  <gazebo reference="base_link">
    <material>Gazebo/Blue</material>
  </gazebo>

  <gazebo reference="torso">
    <material>Gazebo/Red</material>
  </gazebo>

  <gazebo reference="head">
    <material>Gazebo/White</material>
  </gazebo>
</robot>
```

## Configuring Camera Sensors

### 1. Adding a Camera to the Robot

Let's extend our robot with a camera sensor. Create `~/ros2_ws/src/gazebo_test_pkg/urdf/humanoid_with_camera.urdf`:

```xml
<?xml version="1.0"?>
<robot name="humanoid_with_camera">
  <!-- Base Link -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.3 0.2 0.1"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.3 0.2 0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="5.0"/>
      <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/>
    </inertial>
  </link>

  <!-- Torso -->
  <link name="torso">
    <visual>
      <geometry>
        <box size="0.2 0.1 0.4"/>
      </geometry>
      <material name="red">
        <color rgba="1 0 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.2 0.1 0.4"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="3.0"/>
      <inertia ixx="0.05" ixy="0" ixz="0" iyy="0.05" iyz="0" izz="0.05"/>
    </inertial>
  </link>

  <joint name="base_to_torso" type="fixed">
    <parent link="base_link"/>
    <child link="torso"/>
    <origin xyz="0 0 0.25" rpy="0 0 0"/>
  </joint>

  <!-- Head with Camera -->
  <link name="head">
    <visual>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
      <material name="white">
        <color rgba="1 1 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <inertia ixx="0.004" ixy="0" ixz="0" iyy="0.004" iyz="0" izz="0.004"/>
    </inertial>
  </link>

  <joint name="torso_to_head" type="fixed">
    <parent link="torso"/>
    <child link="head"/>
    <origin xyz="0 0 0.25" rpy="0 0 0"/>
  </joint>

  <!-- Camera Mount -->
  <link name="camera_mount">
    <visual>
      <geometry>
        <box size="0.02 0.02 0.02"/>
      </geometry>
      <material name="black">
        <color rgba="0.1 0.1 0.1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.02 0.02 0.02"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.05"/>
      <inertia ixx="1e-6" ixy="0" ixz="0" iyy="1e-6" iyz="0" izz="1e-6"/>
    </inertial>
  </link>

  <joint name="head_to_camera_mount" type="fixed">
    <parent link="head"/>
    <child link="camera_mount"/>
    <origin xyz="0.08 0 0.02" rpy="0 0 0"/>
  </joint>

  <!-- Camera Link -->
  <link name="camera_link">
    <inertial>
      <mass value="0.01"/>
      <origin xyz="0 0 0" rpy="0 0 0"/>
      <inertia ixx="1e-6" ixy="0" ixz="0" iyy="1e-6" iyz="0" izz="1e-6"/>
    </inertial>
  </link>

  <joint name="camera_mount_to_camera" type="fixed">
    <parent link="camera_mount"/>
    <child link="camera_link"/>
    <origin xyz="0 0 0" rpy="0 0 0"/>
  </joint>

  <!-- Camera Sensor -->
  <gazebo reference="camera_link">
    <sensor name="camera_sensor" type="camera">
      <update_rate>30</update_rate>
      <camera name="head_camera">
        <horizontal_fov>1.047</horizontal_fov>  <!-- 60 degrees -->
        <image>
          <width>640</width>
          <height>480</height>
          <format>R8G8B8</format>
        </image>
        <clip>
          <near>0.1</near>
          <far>100</far>
        </clip>
        <noise>
          <type>gaussian</type>
          <mean>0.0</mean>
          <stddev>0.007</stddev>
        </noise>
      </camera>
      <plugin name="camera_controller" filename="libgazebo_ros_camera.so">
        <ros>
          <namespace>/humanoid_robot</namespace>
          <remapping>image_raw:=camera/image_raw</remapping>
          <remapping>camera_info:=camera/camera_info</remapping>
        </ros>
        <frame_name>camera_link</frame_name>
      </plugin>
    </sensor>
  </gazebo>

  <!-- Depth Camera (RGB-D) -->
  <gazebo reference="camera_link">
    <sensor name="depth_camera" type="depth">
      <always_on>true</always_on>
      <update_rate>30</update_rate>
      <camera name="depth_head_camera">
        <horizontal_fov>1.047</horizontal_fov>
        <image>
          <width>640</width>
          <height>480</height>
          <format>R8G8B8</format>
        </image>
        <clip>
          <near>0.1</near>
          <far>10</far>
        </clip>
      </camera>
      <plugin name="depth_camera_controller" filename="libgazebo_ros_openni_kinect.so">
        <ros>
          <namespace>/humanoid_robot</namespace>
          <remapping>rgb/image_raw:=camera/color/image_raw</remapping>
          <remapping>depth/image_raw:=camera/depth/image_raw</remapping>
          <remapping>rgb/camera_info:=camera/color/camera_info</remapping>
          <remapping>depth/camera_info:=camera/depth/camera_info</remapping>
        </ros>
        <frame_name>camera_link</frame_name>
        <baseline>0.1</baseline>
        <distortion_k1>0.0</distortion_k1>
        <distortion_k2>0.0</distortion_k2>
        <distortion_k3>0.0</distortion_k3>
        <distortion_t1>0.0</distortion_t1>
        <distortion_t2>0.0</distortion_t2>
      </plugin>
    </sensor>
  </gazebo>

  <!-- Gazebo materials -->
  <gazebo reference="base_link">
    <material>Gazebo/Blue</material>
  </gazebo>

  <gazebo reference="torso">
    <material>Gazebo/Red</material>
  </gazebo>

  <gazebo reference="head">
    <material>Gazebo/White</material>
  </gazebo>
</robot>
```

## Configuring IMU Sensors

### 1. Adding IMU to the Robot

Create `~/ros2_ws/src/gazebo_test_pkg/urdf/humanoid_with_imu.urdf`:

```xml
<?xml version="1.0"?>
<robot name="humanoid_with_imu">
  <!-- Base Link with IMU -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.3 0.2 0.1"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.3 0.2 0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="5.0"/>
      <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/>
    </inertial>
  </link>

  <!-- IMU Sensor in base -->
  <gazebo reference="base_link">
    <sensor name="imu_sensor" type="imu">
      <always_on>true</always_on>
      <update_rate>100</update_rate>
      <imu>
        <angular_velocity>
          <x>
            <noise type="gaussian">
              <mean>0.0</mean>
              <stddev>2e-4</stddev>  <!-- 2e-4 rad/s standard deviation -->
              <bias_mean>0.0001</bias_mean>
              <bias_stddev>0.000001</bias_stddev>
            </noise>
          </x>
          <y>
            <noise type="gaussian">
              <mean>0.0</mean>
              <stddev>2e-4</stddev>
              <bias_mean>0.0001</bias_mean>
              <bias_stddev>0.000001</bias_stddev>
            </noise>
          </y>
          <z>
            <noise type="gaussian">
              <mean>0.0</mean>
              <stddev>2e-4</stddev>
              <bias_mean>0.0001</bias_mean>
              <bias_stddev>0.000001</bias_stddev>
            </noise>
          </z>
        </angular_velocity>
        <linear_acceleration>
          <x>
            <noise type="gaussian">
              <mean>0.0</mean>
              <stddev>1.7e-2</stddev>  <!-- 1.7e-2 m/s² standard deviation -->
              <bias_mean>0.017</bias_mean>
              <bias_stddev>0.0017</bias_stddev>
            </noise>
          </x>
          <y>
            <noise type="gaussian">
              <mean>0.0</mean>
              <stddev>1.7e-2</stddev>
              <bias_mean>0.017</bias_mean>
              <bias_stddev>0.0017</bias_stddev>
            </noise>
          </y>
          <z>
            <noise type="gaussian">
              <mean>0.0</mean>
              <stddev>1.7e-2</stddev>
              <bias_mean>0.017</bias_mean>
              <bias_stddev>0.0017</bias_stddev>
            </noise>
          </z>
        </linear_acceleration>
      </imu>
      <plugin name="imu_controller" filename="libgazebo_ros_imu.so">
        <ros>
          <namespace>/humanoid_robot</namespace>
          <remapping>~/out:=imu/data</remapping>
        </ros>
        <frame_name>base_link</frame_name>
        <body_name>base_link</body_name>
        <update_rate>100</update_rate>
      </plugin>
    </sensor>
  </gazebo>

  <!-- Torso with additional IMU -->
  <link name="torso">
    <visual>
      <geometry>
        <box size="0.2 0.1 0.4"/>
      </geometry>
      <material name="red">
        <color rgba="1 0 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.2 0.1 0.4"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="3.0"/>
      <inertia ixx="0.05" ixy="0" ixz="0" iyy="0.05" iyz="0" izz="0.05"/>
    </inertial>
  </link>

  <joint name="base_to_torso" type="fixed">
    <parent link="base_link"/>
    <child link="torso"/>
    <origin xyz="0 0 0.25" rpy="0 0 0"/>
  </joint>

  <!-- Torso IMU -->
  <gazebo reference="torso">
    <sensor name="torso_imu" type="imu">
      <always_on>true</always_on>
      <update_rate>100</update_rate>
      <imu>
        <angular_velocity>
          <x>
            <noise type="gaussian">
              <mean>0.0</mean>
              <stddev>2e-4</stddev>
            </noise>
          </x>
          <y>
            <noise type="gaussian">
              <mean>0.0</mean>
              <stddev>2e-4</stddev>
            </noise>
          </y>
          <z>
            <noise type="gaussian">
              <mean>0.0</mean>
              <stddev>2e-4</stddev>
            </noise>
          </z>
        </angular_velocity>
        <linear_acceleration>
          <x>
            <noise type="gaussian">
              <mean>0.0</mean>
              <stddev>1.7e-2</stddev>
            </noise>
          </x>
          <y>
            <noise type="gaussian">
              <mean>0.0</mean>
              <stddev>1.7e-2</stddev>
            </noise>
          </y>
          <z>
            <noise type="gaussian">
              <mean>0.0</mean>
              <stddev>1.7e-2</stddev>
            </noise>
          </z>
        </linear_acceleration>
      </imu>
      <plugin name="torso_imu_controller" filename="libgazebo_ros_imu.so">
        <ros>
          <namespace>/humanoid_robot</namespace>
          <remapping>~/out:=torso_imu/data</remapping>
        </ros>
        <frame_name>torso</frame_name>
        <body_name>torso</body_name>
        <update_rate>100</update_rate>
      </plugin>
    </sensor>
  </gazebo>

  <!-- Head -->
  <link name="head">
    <visual>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
      <material name="white">
        <color rgba="1 1 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <inertia ixx="0.004" ixy="0" ixz="0" iyy="0.004" iyz="0" izz="0.004"/>
    </inertial>
  </link>

  <joint name="torso_to_head" type="fixed">
    <parent link="torso"/>
    <child link="head"/>
    <origin xyz="0 0 0.25" rpy="0 0 0"/>
  </joint>

  <!-- Gazebo materials -->
  <gazebo reference="base_link">
    <material>Gazebo/Blue</material>
  </gazebo>

  <gazebo reference="torso">
    <material>Gazebo/Red</material>
  </gazebo>

  <gazebo reference="head">
    <material>Gazebo/White</material>
  </gazebo>
</robot>
```

## Creating a Comprehensive Launch File

### 1. Create a Launch File for All Sensors

Create `~/ros2_ws/src/gazebo_test_pkg/launch/sensor_integration_launch.py`:

```python
#!/usr/bin/env python3
# File: sensor_integration_launch.py
# Description: Launch file for robot with multiple sensors
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 2 - The Digital Twin (Gazebo & Unity)

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription, ExecuteProcess
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare


def generate_launch_description():
    """Generate the launch description for robot with multiple sensors."""
    # Declare launch arguments
    robot_model_arg = DeclareLaunchArgument(
        'robot_model',
        default_value='humanoid_with_imu.urdf',
        description='Robot model file to load'
    )

    world_arg = DeclareLaunchArgument(
        'world',
        default_value='basic_humanoid_world.sdf',
        description='World file to load'
    )

    use_rviz_arg = DeclareLaunchArgument(
        'use_rviz',
        default_value='true',
        description='Whether to launch RViz'
    )

    # Get launch configurations
    robot_model = LaunchConfiguration('robot_model')
    world = LaunchConfiguration('world')
    use_rviz = LaunchConfiguration('use_rviz')

    return LaunchDescription([
        # Launch arguments
        robot_model_arg,
        world_arg,
        use_rviz_arg,

        # Launch Gazebo server with world
        ExecuteProcess(
            cmd=['gzserver', '--verbose',
                 PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'worlds', world])],
            output='screen'
        ),

        # Launch Gazebo client (GUI)
        ExecuteProcess(
            cmd=['gzclient', '--verbose'],
            output='screen'
        ),

        # Robot State Publisher
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            parameters=[
                {'use_sim_time': True},
                {'robot_description':
                 PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'urdf', robot_model])}
            ],
            output='screen',
        ),

        # Joint State Publisher
        Node(
            package='joint_state_publisher',
            executable='joint_state_publisher',
            name='joint_state_publisher',
            parameters=[
                {'use_sim_time': True}
            ],
            output='screen',
        ),

        # RViz2
        Node(
            package='rviz2',
            executable='rviz2',
            name='rviz2',
            arguments=['-d', PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'rviz', 'config.rviz'])],
            parameters=[
                {'use_sim_time': True}
            ],
            output='screen',
        ),
    ])
```

## Testing and Validating Sensor Data

### 1. Build the Package

```bash
cd ~/ros2_ws
colcon build --packages-select gazebo_test_pkg
source install/setup.bash
```

### 2. Launch the Robot with Sensors

```bash
ros2 launch gazebo_test_pkg sensor_integration_launch.py robot_model:=humanoid_with_imu.urdf
```

### 3. Monitor Sensor Topics

Open a new terminal and check available topics:

```bash
source ~/ros2_ws/install/setup.bash
ros2 topic list | grep -E "(scan|camera|imu)"
```

You should see topics like:
- `/humanoid_robot/imu/data`
- `/humanoid_robot/torso_imu/data`
- `/humanoid_robot/camera/image_raw`
- `/scan`

### 4. View Sensor Data

Monitor the IMU data:

```bash
ros2 topic echo /humanoid_robot/imu/data
```

Monitor the camera data:

```bash
# Install image view if not already installed
sudo apt install ros-humble-image-view

# View camera feed
ros2 run image_view image_view --ros-args --remap image:=/humanoid_robot/camera/image_raw
```

Monitor LiDAR data:

```bash
# Install visualization tools if not already installed
sudo apt install ros-humble-rviz2

# Or echo the scan data
ros2 topic echo /scan
```

## Advanced Sensor Configuration

### 1. Creating Custom Noise Models

For more realistic sensor simulation, you can create custom noise models. Create a configuration file `~/ros2_ws/src/gazebo_test_pkg/config/sensor_noise.yaml`:

```yaml
# Sensor noise configuration for humanoid robot
humanoid_robot:
  ros__parameters:
    # IMU noise parameters
    imu_noise:
      angular_velocity:
        x:
          mean: 0.0
          stddev: 2.0e-4
          bias_mean: 0.0001
          bias_stddev: 1.0e-6
        y:
          mean: 0.0
          stddev: 2.0e-4
          bias_mean: 0.0001
          bias_stddev: 1.0e-6
        z:
          mean: 0.0
          stddev: 2.0e-4
          bias_mean: 0.0001
          bias_stddev: 1.0e-6
      linear_acceleration:
        x:
          mean: 0.0
          stddev: 1.7e-2
          bias_mean: 0.017
          bias_stddev: 0.0017
        y:
          mean: 0.0
          stddev: 1.7e-2
          bias_mean: 0.017
          bias_stddev: 0.0017
        z:
          mean: 0.0
          stddev: 1.7e-2
          bias_mean: 0.017
          bias_stddev: 0.0017

    # LiDAR noise parameters
    lidar_noise:
      range_stddev: 0.01  # 1cm standard deviation
      resolution: 0.01    # 1cm resolution

    # Camera noise parameters
    camera_noise:
      pixel_noise_stddev: 0.5  # Noise level in pixels
      quantization_levels: 256  # Color quantization
```

### 2. Sensor Validation Node

Create a Python script to validate sensor data quality. Create `gazebo_test_pkg/gazebo_test_pkg/sensor_validator.py`:

```python
#!/usr/bin/env python3
# File: sensor_validator.py
# Description: Validate sensor data quality in simulation
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 2 - The Digital Twin (Gazebo & Unity)

import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Imu, LaserScan, Image
from std_msgs.msg import Header
import numpy as np
from scipy.spatial.transform import Rotation as R


class SensorValidator(Node):
    """Validate sensor data quality in simulation."""

    def __init__(self):
        """Initialize the sensor validator node."""
        super().__init__('sensor_validator')

        # IMU validation
        self.imu_subscription = self.create_subscription(
            Imu,
            '/humanoid_robot/imu/data',
            self.imu_callback,
            10
        )

        # LiDAR validation
        self.scan_subscription = self.create_subscription(
            LaserScan,
            '/scan',
            self.scan_callback,
            10
        )

        # Camera validation
        self.image_subscription = self.create_subscription(
            Image,
            '/humanoid_robot/camera/image_raw',
            self.image_callback,
            10
        )

        # Statistics
        self.imu_count = 0
        self.scan_count = 0
        self.image_count = 0

        # Validation thresholds
        self.imu_angular_velocity_threshold = 10.0  # rad/s
        self.imu_linear_acceleration_threshold = 50.0  # m/s²
        self.lidar_range_min = 0.05  # m
        self.lidar_range_max = 50.0  # m

        self.get_logger().info('Sensor validator initialized')

    def imu_callback(self, msg):
        """Validate IMU data."""
        self.imu_count += 1

        # Check angular velocity magnitude
        ang_vel_mag = np.sqrt(
            msg.angular_velocity.x**2 +
            msg.angular_velocity.y**2 +
            msg.angular_velocity.z**2
        )

        if ang_vel_mag > self.imu_angular_velocity_threshold:
            self.get_logger().warn(
                f'High angular velocity: {ang_vel_mag:.3f} rad/s at count {self.imu_count}'
            )

        # Check linear acceleration magnitude
        lin_acc_mag = np.sqrt(
            msg.linear_acceleration.x**2 +
            msg.linear_acceleration.y**2 +
            msg.linear_acceleration.z**2
        )

        # Account for gravity (should be ~9.81 m/s²)
        expected_gravity = 9.81
        if abs(lin_acc_mag - expected_gravity) > 5.0:  # Allow some variation
            self.get_logger().info(
                f'Acceleration magnitude: {lin_acc_mag:.3f} m/s² (gravity expected: {expected_gravity})'
            )

        # Log every 100 messages
        if self.imu_count % 100 == 0:
            self.get_logger().info(
                f'IMU validation - Count: {self.imu_count}, '
                f'Angular Vel: ({msg.angular_velocity.x:.3f}, {msg.angular_velocity.y:.3f}, {msg.angular_velocity.z:.3f}), '
                f'Linear Acc: ({msg.linear_acceleration.x:.3f}, {msg.linear_acceleration.y:.3f}, {msg.linear_acceleration.z:.3f})'
            )

    def scan_callback(self, msg):
        """Validate LiDAR data."""
        self.scan_count += 1

        # Check range values
        valid_ranges = [r for r in msg.ranges if self.lidar_range_min <= r <= self.lidar_range_max]
        invalid_count = len(msg.ranges) - len(valid_ranges)

        if invalid_count > 0:
            self.get_logger().warn(
                f'Invalid range values: {invalid_count}/{len(msg.ranges)} at count {self.scan_count}'
            )

        # Log every 10 messages
        if self.scan_count % 10 == 0:
            self.get_logger().info(
                f'LiDAR validation - Count: {self.scan_count}, '
                f'Valid ranges: {len(valid_ranges)}/{len(msg.ranges)}, '
                f'Min: {min(msg.ranges) if msg.ranges else 0:.2f}m, '
                f'Max: {max(msg.ranges) if msg.ranges else 0:.2f}m'
            )

    def image_callback(self, msg):
        """Validate camera data."""
        self.image_count += 1

        # Basic validation
        if msg.width <= 0 or msg.height <= 0:
            self.get_logger().error(f'Invalid image dimensions: {msg.width}x{msg.height}')
            return

        if len(msg.data) != msg.width * msg.height * 3:  # Assuming RGB
            self.get_logger().warn(f'Unexpected image data size: {len(msg.data)} vs expected {msg.width * msg.height * 3}')

        # Log every 10 messages
        if self.image_count % 10 == 0:
            self.get_logger().info(
                f'Camera validation - Count: {self.image_count}, '
                f'Dimensions: {msg.width}x{msg.height}, '
                f'Encoding: {msg.encoding}'
            )


def main(args=None):
    """Main function to run the sensor validator."""
    rclpy.init(args=args)
    sensor_validator = SensorValidator()

    try:
        rclpy.spin(sensor_validator)
    except KeyboardInterrupt:
        pass
    finally:
        sensor_validator.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### 3. Update setup.py

Add the new script to your `setup.py` in `~/ros2_ws/src/gazebo_test_pkg/setup.py`:

```python
entry_points={
    'console_scripts': [
        'sensor_validator = gazebo_test_pkg.sensor_validator:main',
    ],
},
```

### 4. Build and Test Validation

```bash
cd ~/ros2_ws
colcon build --packages-select gazebo_test_pkg
source install/setup.bash

# Run the validator while Gazebo is running
ros2 run gazebo_test_pkg sensor_validator
```

## Best Practices for Sensor Configuration

### 1. Realistic Noise Models
- Use noise parameters that match real hardware specifications
- Include bias and drift characteristics
- Consider environmental factors (temperature, vibration)

### 2. Performance Optimization
- Use appropriate update rates for each sensor type
- Consider computational cost of high-resolution sensors
- Implement sensor-level filtering when appropriate

### 3. Validation and Calibration
- Regularly validate simulated data against real hardware
- Document sensor characteristics and limitations
- Create test scenarios for sensor validation

## Troubleshooting

### Common Sensor Issues

1. **No sensor data**: Check Gazebo plugins are properly loaded
2. **High CPU usage**: Reduce sensor update rates or simplify models
3. **Data inconsistencies**: Verify coordinate frame transformations
4. **Noise too high/low**: Adjust noise parameters to match real hardware

### Verification Commands

```bash
# Check if sensor plugins are loaded
gz topic -l | grep -E "(scan|imu|camera)"

# Monitor specific sensor topics
ros2 topic hz /humanoid_robot/imu/data
ros2 topic hz /scan
ros2 topic hz /humanoid_robot/camera/image_raw
```

## Next Steps

Now that you have configured realistic sensors for your humanoid robot, you can:
- Implement sensor fusion algorithms
- Develop perception pipelines
- Test navigation and mapping algorithms
- Validate sim-to-real transfer

## Learning Objectives Achieved

After completing this tutorial, you should be able to:
- Configure LiDAR, camera, and IMU sensors in Gazebo
- Set up realistic noise models for sensor simulation
- Validate sensor data quality and realism
- Create custom sensor configurations for specific applications
- Implement sensor validation techniques

**Difficulty**: Intermediate
**Estimated Time**: 75-90 minutes