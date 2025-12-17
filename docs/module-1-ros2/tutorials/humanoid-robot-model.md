# Tutorial: Building a Simple Humanoid Robot Model

This tutorial guides you through creating a simple humanoid robot model using URDF (Unified Robot Description Format), which is fundamental for describing robot geometry and kinematics in ROS 2.

## Prerequisites

Before starting this tutorial, ensure you have:
- Completed previous ROS 2 tutorials
- Understanding of ROS 2 concepts
- Basic knowledge of 3D geometry and coordinate systems

## Learning Objectives

By the end of this tutorial, you will be able to:
- Create a basic humanoid robot URDF model
- Define robot links and joints for humanoid kinematics
- Visualize the robot model in RViz
- Understand the relationship between URDF and robot kinematics

## Understanding URDF for Humanoid Robots

URDF (Unified Robot Description Format) is an XML format used to describe robot models in ROS. For humanoid robots, URDF defines the physical structure including links (body parts) and joints (connections between parts).

### 1. Basic URDF Structure

Create a URDF directory in your package:
```bash
mkdir -p ~/ros2_ws/src/my_robot_pkg/urdf
```

Create a basic humanoid robot URDF file `~/ros2_ws/src/my_robot_pkg/urdf/simple_humanoid.urdf`:

```xml
<?xml version="1.0"?>
<!-- File: simple_humanoid.urdf -->
<!-- Description: Basic humanoid robot model -->
<!-- Author: Book Authors -->
<!-- Date: 2025-12-17 -->
<!-- License: Apache 2.0 -->
<!-- Related to: Module 1 - The Robotic Nervous System (ROS 2) -->

<robot name="simple_humanoid">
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

  <!-- Left Arm -->
  <link name="left_upper_arm">
    <visual>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
      <material name="green">
        <color rgba="0 1 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.005" ixy="0" ixz="0" iyy="0.005" iyz="0" izz="0.0005"/>
    </inertial>
  </link>

  <joint name="torso_to_left_upper_arm" type="revolute">
    <parent link="torso"/>
    <child link="left_upper_arm"/>
    <origin xyz="0.15 0 0.1" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="100" velocity="1"/>
  </joint>

  <link name="left_lower_arm">
    <visual>
      <geometry>
        <cylinder length="0.3" radius="0.04"/>
      </geometry>
      <material name="green">
        <color rgba="0 1 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.3" radius="0.04"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.3"/>
      <inertia ixx="0.003" ixy="0" ixz="0" iyy="0.003" iyz="0" izz="0.0003"/>
    </inertial>
  </link>

  <joint name="left_upper_arm_to_lower_arm" type="revolute">
    <parent link="left_upper_arm"/>
    <child link="left_lower_arm"/>
    <origin xyz="0 0 -0.15" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="100" velocity="1"/>
  </joint>

  <!-- Right Arm -->
  <link name="right_upper_arm">
    <visual>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
      <material name="green">
        <color rgba="0 1 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.3" radius="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.005" ixy="0" ixz="0" iyy="0.005" iyz="0" izz="0.0005"/>
    </inertial>
  </link>

  <joint name="torso_to_right_upper_arm" type="revolute">
    <parent link="torso"/>
    <child link="right_upper_arm"/>
    <origin xyz="-0.15 0 0.1" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="100" velocity="1"/>
  </joint>

  <link name="right_lower_arm">
    <visual>
      <geometry>
        <cylinder length="0.3" radius="0.04"/>
      </geometry>
      <material name="green">
        <color rgba="0 1 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.3" radius="0.04"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.3"/>
      <inertia ixx="0.003" ixy="0" ixz="0" iyy="0.003" iyz="0" izz="0.0003"/>
    </inertial>
  </link>

  <joint name="right_upper_arm_to_lower_arm" type="revolute">
    <parent link="right_upper_arm"/>
    <child link="right_lower_arm"/>
    <origin xyz="0 0 -0.15" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="100" velocity="1"/>
  </joint>

  <!-- Left Leg -->
  <link name="left_upper_leg">
    <visual>
      <geometry>
        <cylinder length="0.4" radius="0.06"/>
      </geometry>
      <material name="yellow">
        <color rgba="1 1 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.4" radius="0.06"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.8"/>
      <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <joint name="base_to_left_upper_leg" type="fixed">
    <parent link="base_link"/>
    <child link="left_upper_leg"/>
    <origin xyz="0.1 0 -0.2" rpy="0 0 0"/>
  </joint>

  <link name="left_lower_leg">
    <visual>
      <geometry>
        <cylinder length="0.4" radius="0.05"/>
      </geometry>
      <material name="yellow">
        <color rgba="1 1 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.4" radius="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.6"/>
      <inertia ixx="0.008" ixy="0" ixz="0" iyy="0.008" iyz="0" izz="0.0008"/>
    </inertial>
  </link>

  <joint name="left_upper_leg_to_lower_leg" type="fixed">
    <parent link="left_upper_leg"/>
    <child link="left_lower_leg"/>
    <origin xyz="0 0 -0.2" rpy="0 0 0"/>
  </joint>

  <!-- Right Leg -->
  <link name="right_upper_leg">
    <visual>
      <geometry>
        <cylinder length="0.4" radius="0.06"/>
      </geometry>
      <material name="yellow">
        <color rgba="1 1 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.4" radius="0.06"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.8"/>
      <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <joint name="base_to_right_upper_leg" type="fixed">
    <parent link="base_link"/>
    <child link="right_upper_leg"/>
    <origin xyz="-0.1 0 -0.2" rpy="0 0 0"/>
  </joint>

  <link name="right_lower_leg">
    <visual>
      <geometry>
        <cylinder length="0.4" radius="0.05"/>
      </geometry>
      <material name="yellow">
        <color rgba="1 1 0 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <cylinder length="0.4" radius="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.6"/>
      <inertia ixx="0.008" ixy="0" ixz="0" iyy="0.008" iyz="0" izz="0.0008"/>
    </inertial>
  </link>

  <joint name="right_upper_leg_to_lower_leg" type="fixed">
    <parent link="right_upper_leg"/>
    <child link="right_lower_leg"/>
    <origin xyz="0 0 -0.2" rpy="0 0 0"/>
  </joint>
</robot>
```

## Visualizing the Robot Model

### 1. Create a Robot State Publisher Node

Create a file `my_robot_pkg/my_robot_pkg/robot_state_publisher.py`:

```python
#!/usr/bin/env python3
# File: robot_state_publisher.py
# Description: Publish robot joint states for visualization
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState
from std_msgs.msg import Header
import math
import time


class RobotStatePublisher(Node):
    """Publishes joint states for robot visualization."""

    def __init__(self):
        """Initialize the robot state publisher."""
        super().__init__('robot_state_publisher')

        self.joint_publisher = self.create_publisher(JointState, 'joint_states', 10)

        # Create a timer to publish joint states
        timer_period = 0.1  # seconds
        self.timer = self.create_timer(timer_period, self.publish_joint_states)

        # Initialize joint positions for animation
        self.time = 0.0

        self.get_logger().info('Robot state publisher started')

    def publish_joint_states(self):
        """Publish joint state messages."""
        # Create joint state message
        msg = JointState()
        msg.header = Header()
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.header.frame_id = 'base_link'

        # Define joint names (only the revolute joints for animation)
        msg.name = [
            'torso_to_left_upper_arm',
            'left_upper_arm_to_lower_arm',
            'torso_to_right_upper_arm',
            'right_upper_arm_to_lower_arm'
        ]

        # Calculate animated joint positions
        self.time += 0.1  # Increment time for animation

        # Animate joints with sine waves
        left_shoulder_pos = 0.5 * math.sin(self.time)
        left_elbow_pos = 0.3 * math.sin(self.time * 1.2)
        right_shoulder_pos = 0.5 * math.sin(self.time + math.pi)  # Opposite phase
        right_elbow_pos = 0.3 * math.sin(self.time * 1.2 + math.pi)  # Opposite phase

        msg.position = [
            left_shoulder_pos,
            left_elbow_pos,
            right_shoulder_pos,
            right_elbow_pos
        ]

        # Set velocities and efforts to zero
        msg.velocity = [0.0] * len(msg.position)
        msg.effort = [0.0] * len(msg.position)

        # Publish the message
        self.joint_publisher.publish(msg)


def main(args=None):
    """Main function to run the robot state publisher."""
    rclpy.init(args=args)
    robot_state_publisher = RobotStatePublisher()

    try:
        rclpy.spin(robot_state_publisher)
    except KeyboardInterrupt:
        pass
    finally:
        robot_state_publisher.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### 2. Update setup.py for the new script

Add the new script to the `setup.py` entry points:

```python
entry_points={
    'console_scripts': [
        'talker = my_robot_pkg.talker:main',
        'listener = my_robot_pkg.listener:main',
        'multi_publisher = my_robot_pkg.multi_publisher:main',
        'multi_subscriber = my_robot_pkg.multi_subscriber:main',
        'qos_publisher = my_robot_pkg.qos_publisher:main',
        'qos_subscriber = my_robot_pkg.qos_subscriber:main',
        'relay_node = my_robot_pkg.relay_node:main',
        'robot_control_server = my_robot_pkg.robot_control_server:main',
        'robot_control_client = my_robot_pkg.robot_control_client:main',
        'navigation_server = my_robot_pkg.navigation_server:main',
        'navigation_client = my_robot_pkg.navigation_client:main',
        'robot_state_publisher = my_robot_pkg.robot_state_publisher:main',
    ],
},
```

## Launch File for Visualization

Create a launch file `~/ros2_ws/src/my_robot_pkg/launch/robot_visualization_launch.py`:

```python
#!/usr/bin/env python3
# File: robot_visualization_launch.py
# Description: Launch file for robot visualization
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch.substitutions import PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare


def generate_launch_description():
    """Generate the launch description for robot visualization."""
    # Declare launch argument for URDF file
    urdf_arg = DeclareLaunchArgument(
        'urdf',
        default_value=PathJoinSubstitution([
            FindPackageShare('my_robot_pkg'),
            'urdf',
            'simple_humanoid.urdf'
        ]),
        description='Path to URDF file'
    )

    urdf_path = LaunchConfiguration('urdf')

    return LaunchDescription([
        urdf_arg,

        # Robot state publisher
        Node(
            package='my_robot_pkg',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            output='screen',
        ),

        # Joint state publisher (loads URDF and publishes transforms)
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='robot_state_publisher_from_urdf',
            parameters=[
                {'robot_description': open(urdf_path.perform(None)).read()}
            ],
            output='screen',
        ),
    ])
```

## Testing the Robot Model

### 1. Build the Package
```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_pkg --symlink-install
source install/setup.bash
```

### 2. Test URDF with Check Tools
```bash
# Check URDF syntax
check_urdf ~/ros2_ws/src/my_robot_pkg/urdf/simple_humanoid.urdf

# Print URDF information
urdf_to_graphiz ~/ros2_ws/src/my_robot_pkg/urdf/simple_humanoid.urdf
```

### 3. Visualize in RViz
Terminal 1 (launch the visualization):
```bash
source ~/ros2_ws/install/setup.bash
ros2 launch my_robot_pkg robot_visualization_launch.py
```

Terminal 2 (run RViz):
```bash
source ~/ros2_ws/install/setup.bash
rviz2
```

In RViz, add the following displays:
- **RobotModel**: Set the description to `/robot_description`
- **TF**: Visualize the coordinate frames

### 4. View URDF in Command Line
```bash
# Echo the robot description
ros2 param get /robot_state_publisher_from_urdf robot_description
```

## Advanced URDF Concepts

### 1. Xacro for Complex Models

Create a directory for Xacro files:
```bash
mkdir -p ~/ros2_ws/src/my_robot_pkg/xacro
```

Create a parameterized humanoid model `~/ros2_ws/src/my_robot_pkg/xacro/humanoid_robot.xacro`:

```xml
<?xml version="1.0"?>
<!-- File: humanoid_robot.xacro -->
<!-- Description: Parameterized humanoid robot model using Xacro -->
<!-- Author: Book Authors -->
<!-- Date: 2025-12-17 -->
<!-- License: Apache 2.0 -->
<!-- Related to: Module 1 - The Robotic Nervous System (ROS 2) -->

<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="parameterized_humanoid">

  <!-- Define properties -->
  <xacro:property name="M_PI" value="3.1415926535897931" />
  <xacro:property name="base_size_x" value="0.3" />
  <xacro:property name="base_size_y" value="0.2" />
  <xacro:property name="base_size_z" value="0.1" />
  <xacro:property name="torso_height" value="0.4" />
  <xacro:property name="arm_length" value="0.3" />
  <xacro:property name="leg_length" value="0.4" />

  <!-- Macro for creating a generic link -->
  <xacro:macro name="generic_link" params="name size_x size_y size_z mass color">
    <link name="${name}">
      <visual>
        <geometry>
          <box size="${size_x} ${size_y} ${size_z}"/>
        </geometry>
        <material name="${name}_material">
          <color rgba="${color}"/>
        </material>
      </visual>
      <collision>
        <geometry>
          <box size="${size_x} ${size_y} ${size_z}"/>
        </geometry>
      </collision>
      <inertial>
        <mass value="${mass}"/>
        <inertia ixx="${mass * (size_y*size_y + size_z*size_z) / 12}"
                 ixy="0" ixz="0"
                 iyy="${mass * (size_x*size_x + size_z*size_z) / 12}"
                 iyz="0"
                 izz="${mass * (size_x*size_x + size_y*size_y) / 12}"/>
      </inertial>
    </link>
  </xacro:macro>

  <!-- Base Link -->
  <xacro:generic_link name="base_link"
                      size_x="${base_size_x}"
                      size_y="${base_size_y}"
                      size_z="${base_size_z}"
                      mass="5.0"
                      color="0 0 1 1"/>

  <!-- Torso -->
  <xacro:generic_link name="torso"
                      size_x="0.2"
                      size_y="0.1"
                      size_z="${torso_height}"
                      mass="3.0"
                      color="1 0 0 1"/>

  <joint name="base_to_torso" type="fixed">
    <parent link="base_link"/>
    <child link="torso"/>
    <origin xyz="0 0 ${base_size_z/2 + torso_height/2}" rpy="0 0 0"/>
  </joint>

  <!-- Head -->
  <link name="head">
    <visual>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
      <material name="head_material">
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
    <origin xyz="0 0 ${torso_height/2 + 0.1}" rpy="0 0 0"/>
  </joint>

  <!-- Arms -->
  <xacro:macro name="arm" params="side position">
    <link name="${side}_upper_arm">
      <visual>
        <geometry>
          <cylinder length="${arm_length}" radius="0.05"/>
        </geometry>
        <material name="${side}_arm_material">
          <color rgba="0 1 0 1"/>
        </material>
      </visual>
      <collision>
        <geometry>
          <cylinder length="${arm_length}" radius="0.05"/>
        </geometry>
      </collision>
      <inertial>
        <mass value="0.5"/>
        <inertia ixx="0.005" ixy="0" ixz="0" iyy="0.005" iyz="0" izz="0.0005"/>
      </inertial>
    </link>

    <joint name="torso_to_${side}_upper_arm" type="revolute">
      <parent link="torso"/>
      <child link="${side}_upper_arm"/>
      <origin xyz="${position * 0.15} 0 ${torso_height*0.25}" rpy="0 0 0"/>
      <axis xyz="0 1 0"/>
      <limit lower="-1.57" upper="1.57" effort="100" velocity="1"/>
    </joint>

    <link name="${side}_lower_arm">
      <visual>
        <geometry>
          <cylinder length="${arm_length}" radius="0.04"/>
        </geometry>
        <material name="${side}_arm_material">
          <color rgba="0 1 0 1"/>
        </material>
      </visual>
      <collision>
        <geometry>
          <cylinder length="${arm_length}" radius="0.04"/>
        </geometry>
      </collision>
      <inertial>
        <mass value="0.3"/>
        <inertia ixx="0.003" ixy="0" ixz="0" iyy="0.003" iyz="0" izz="0.0003"/>
      </inertial>
    </link>

    <joint name="${side}_upper_arm_to_lower_arm" type="revolute">
      <parent link="${side}_upper_arm"/>
      <child link="${side}_lower_arm"/>
      <origin xyz="0 0 -${arm_length/2}" rpy="0 0 0"/>
      <axis xyz="0 1 0"/>
      <limit lower="-1.57" upper="1.57" effort="100" velocity="1"/>
    </joint>
  </xacro:macro>

  <!-- Instantiate arms using macro -->
  <xacro:arm side="left" position="1"/>
  <xacro:arm side="right" position="-1"/>

  <!-- Legs -->
  <xacro:macro name="leg" params="side position">
    <link name="${side}_upper_leg">
      <visual>
        <geometry>
          <cylinder length="${leg_length}" radius="0.06"/>
        </geometry>
        <material name="${side}_leg_material">
          <color rgba="1 1 0 1"/>
        </material>
      </visual>
      <collision>
        <geometry>
          <cylinder length="${leg_length}" radius="0.06"/>
        </geometry>
      </collision>
      <inertial>
        <mass value="0.8"/>
        <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.001"/>
      </inertial>
    </link>

    <joint name="base_to_${side}_upper_leg" type="fixed">
      <parent link="base_link"/>
      <child link="${side}_upper_leg"/>
      <origin xyz="${position * 0.1} 0 -${base_size_z/2 + leg_length/2}" rpy="0 0 0"/>
    </joint>

    <link name="${side}_lower_leg">
      <visual>
        <geometry>
          <cylinder length="${leg_length}" radius="0.05"/>
      </geometry>
        <material name="${side}_leg_material">
          <color rgba="1 1 0 1"/>
        </material>
      </visual>
      <collision>
        <geometry>
          <cylinder length="${leg_length}" radius="0.05"/>
        </geometry>
      </collision>
      <inertial>
        <mass value="0.6"/>
        <inertia ixx="0.008" ixy="0" ixz="0" iyy="0.008" iyz="0" izz="0.0008"/>
      </inertial>
    </link>

    <joint name="${side}_upper_leg_to_lower_leg" type="fixed">
      <parent link="${side}_upper_leg"/>
      <child link="${side}_lower_leg"/>
      <origin xyz="0 0 -${leg_length/2}" rpy="0 0 0"/>
    </joint>
  </xacro:macro>

  <!-- Instantiate legs using macro -->
  <xacro:leg side="left" position="1"/>
  <xacro:leg side="right" position="-1"/>

</robot>
```

### 2. Create Xacro Launch File

Create `~/ros2_ws/src/my_robot_pkg/launch/xacro_robot_launch.py`:

```python
#!/usr/bin/env python3
# File: xacro_robot_launch.py
# Description: Launch file for Xacro robot model
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch.substitutions import PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare
from xacro import process_file


def generate_launch_description():
    """Generate the launch description for Xacro robot model."""
    # Declare launch argument for URDF file
    xacro_arg = DeclareLaunchArgument(
        'xacro',
        default_value=PathJoinSubstitution([
            FindPackageShare('my_robot_pkg'),
            'xacro',
            'humanoid_robot.xacro'
        ]),
        description='Path to Xacro file'
    )

    xacro_path = LaunchConfiguration('xacro')

    return LaunchDescription([
        xacro_arg,

        # Robot state publisher with Xacro processed URDF
        Node(
            package='my_robot_pkg',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            output='screen',
        ),

        # Robot state publisher from URDF (processed from Xacro)
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='xacro_robot_state_publisher',
            parameters=[
                {'robot_description': process_file(xacro_path.perform(None)).toprettyxml(indent='  ')}
            ],
            output='screen',
        ),
    ])
```

## Understanding the Nervous System Analogy

In the context of a humanoid robot's nervous system:
- **URDF links** represent the physical structures (bones, muscles, sensors)
- **URDF joints** represent the connections and degrees of freedom (joints, articulations)
- **Joint limits** represent the physiological constraints of the body
- **Inertial properties** represent the physical characteristics that affect movement

## Troubleshooting

### Common Issues

1. **URDF syntax errors**: Use `check_urdf` to validate your URDF files
2. **Missing dependencies**: Install `xacro` package if using Xacro files
3. **Visualization issues**: Ensure joint states are being published
4. **Coordinate frame problems**: Check that all origins and rotations are correct

## Next Steps

Now that you've created a basic humanoid robot model, you have completed the core ROS 2 tutorials. You understand:
- Publisher-subscriber patterns
- Services and actions
- Launch files and system orchestration
- Robot description with URDF

## Learning Objectives Achieved

After completing this tutorial, you should be able to:
- Create basic humanoid robot models using URDF
- Define links and joints for humanoid kinematics
- Visualize robot models in RViz
- Use Xacro for parameterized and reusable robot descriptions
- Understand the relationship between URDF and robot kinematics

**Difficulty**: Intermediate
**Estimated Time**: 75-90 minutes