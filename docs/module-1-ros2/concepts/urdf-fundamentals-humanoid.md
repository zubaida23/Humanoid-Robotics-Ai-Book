# URDF Fundamentals for Humanoid Robot Description

## Introduction to URDF

**URDF (Unified Robot Description Format)** is an XML-based format used in ROS to describe robot models. For humanoid robots, URDF provides the essential framework for defining the robot's physical structure, including links (rigid bodies), joints (connections between links), and visual/collision properties. Understanding URDF is crucial for humanoid robotics as it enables simulation, visualization, motion planning, and control.

## URDF Structure and Components

### Basic URDF Elements

A URDF file consists of several key elements:

- **Links**: Represent rigid bodies of the robot (e.g., torso, limbs, head)
- **Joints**: Define how links connect and move relative to each other
- **Visual**: Defines how the robot appears in visualization tools
- **Collision**: Defines collision geometry for physics simulation
- **Inertial**: Specifies mass, center of mass, and inertia properties

### Basic URDF Example

```xml
<?xml version="1.0"?>
<robot name="simple_humanoid">
  <!-- Base link -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.2 0.1 0.1"/>
      </geometry>
      <material name="blue">
        <color rgba="0 0 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.2 0.1 0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.01"/>
    </inertial>
  </link>

  <!-- Example link connected by a joint -->
  <link name="head_link">
    <visual>
      <geometry>
        <sphere radius="0.05"/>
      </geometry>
      <material name="white">
        <color rgba="1 1 1 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <sphere radius="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.001" ixy="0" ixz="0" iyy="0.001" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <!-- Joint connecting base to head -->
  <joint name="neck_joint" type="revolute">
    <parent link="base_link"/>
    <child link="head_link"/>
    <origin xyz="0 0 0.15" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-0.5" upper="0.5" effort="10" velocity="1"/>
  </joint>
</robot>
```

## Link Definition

### Link Components

Each link in a URDF model contains:

#### Visual Properties
- **Geometry**: Shape of the link (box, cylinder, sphere, mesh)
- **Material**: Color and appearance properties
- **Origin**: Position and orientation relative to joint frame

#### Collision Properties
- **Geometry**: Collision shape (often simplified from visual)
- **Origin**: Position and orientation for collision detection

#### Inertial Properties
- **Mass**: Physical mass of the link
- **Inertia**: 3x3 inertia matrix describing how mass is distributed
- **Origin**: Center of mass location

### Link Example with All Properties

```xml
<link name="left_upper_arm">
  <visual>
    <origin xyz="0 0 -0.15" rpy="0 0 0"/>
    <geometry>
      <cylinder length="0.3" radius="0.05"/>
    </geometry>
    <material name="gray">
      <color rgba="0.5 0.5 0.5 1"/>
    </material>
  </visual>

  <collision>
    <origin xyz="0 0 -0.15" rpy="0 0 0"/>
    <geometry>
      <cylinder length="0.3" radius="0.05"/>
    </geometry>
  </collision>

  <inertial>
    <origin xyz="0 0 -0.15" rpy="0 0 0"/>
    <mass value="0.8"/>
    <inertia ixx="0.006" ixy="0" ixz="0" iyy="0.006" iyz="0" izz="0.0005"/>
  </inertial>
</link>
```

## Joint Definition

### Joint Types

URDF supports several joint types for different movement capabilities:

#### Revolute Joint
- Rotational movement around a single axis
- Has position limits
- Example: Elbow, knee, shoulder joints

```xml
<joint name="left_elbow_joint" type="revolute">
  <parent link="left_upper_arm"/>
  <child link="left_lower_arm"/>
  <origin xyz="0 0 -0.3" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <limit lower="-2.0" upper="0.5" effort="100" velocity="2.0"/>
  <dynamics damping="0.1" friction="0.0"/>
</joint>
```

#### Continuous Joint
- Unlimited rotational movement
- No position limits
- Example: Rotating base, continuous wrist rotation

```xml
<joint name="waist_rotation" type="continuous">
  <parent link="torso"/>
  <child link="pelvis"/>
  <origin xyz="0 0 -0.2" rpy="0 0 0"/>
  <axis xyz="0 0 1"/>
  <dynamics damping="0.2"/>
</joint>
```

#### Prismatic Joint
- Linear sliding movement
- Has position limits
- Example: Linear actuators, telescoping mechanisms

```xml
<joint name="linear_joint" type="prismatic">
  <parent link="base"/>
  <child link="extension"/>
  <origin xyz="0.1 0 0" rpy="0 0 0"/>
  <axis xyz="1 0 0"/>
  <limit lower="0" upper="0.5" effort="50" velocity="0.5"/>
</joint>
```

#### Fixed Joint
- No movement between links
- Used to attach sensors, tools, or combine parts
- Most common joint type in robots

```xml
<joint name="camera_mount" type="fixed">
  <parent link="head"/>
  <child link="camera_frame"/>
  <origin xyz="0.05 0 0.05" rpy="0 0 0"/>
</joint>
```

#### Floating Joint
- Six degrees of freedom (3 translation + 3 rotation)
- Used for base when robot is not fixed to world

## Complete Humanoid Robot URDF

Here's a more complete example of a humanoid robot URDF:

```xml
<?xml version="1.0"?>
<robot name="humanoid_robot" xmlns:xacro="http://www.ros.org/wiki/xacro">
  <!-- Materials -->
  <material name="black">
    <color rgba="0.0 0.0 0.0 1.0"/>
  </material>
  <material name="blue">
    <color rgba="0.0 0.0 0.8 1.0"/>
  </material>
  <material name="green">
    <color rgba="0.0 0.8 0.0 1.0"/>
  </material>
  <material name="grey">
    <color rgba="0.5 0.5 0.5 1.0"/>
  </material>
  <material name="orange">
    <color rgba="1.0 0.4235294117647059 0.0392156862745098 1.0"/>
  </material>
  <material name="brown">
    <color rgba="0.8705882352941177 0.8117647058823529 0.7647058823529411 1.0"/>
  </material>
  <material name="red">
    <color rgba="0.8 0.0 0.0 1.0"/>
  </material>
  <material name="white">
    <color rgba="1.0 1.0 1.0 1.0"/>
  </material>

  <!-- Base link - pelvis -->
  <link name="base_link">
    <visual>
      <origin xyz="0 0 0" rpy="0 0 0"/>
      <geometry>
        <box size="0.2 0.2 0.1"/>
      </geometry>
      <material name="grey"/>
    </visual>
    <collision>
      <origin xyz="0 0 0" rpy="0 0 0"/>
      <geometry>
        <box size="0.2 0.2 0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="5.0"/>
      <origin xyz="0 0 0" rpy="0 0 0"/>
      <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/>
    </inertial>
  </link>

  <!-- Torso -->
  <link name="torso">
    <visual>
      <origin xyz="0 0 0.3" rpy="0 0 0"/>
      <geometry>
        <box size="0.3 0.2 0.4"/>
      </geometry>
      <material name="orange"/>
    </visual>
    <collision>
      <origin xyz="0 0 0.3" rpy="0 0 0"/>
      <geometry>
        <box size="0.3 0.2 0.4"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="8.0"/>
      <origin xyz="0 0 0.3" rpy="0 0 0"/>
      <inertia ixx="0.3" ixy="0" ixz="0" iyy="0.3" iyz="0" izz="0.2"/>
    </inertial>
  </link>

  <joint name="torso_joint" type="fixed">
    <parent link="base_link"/>
    <child link="torso"/>
    <origin xyz="0 0 0.05" rpy="0 0 0"/>
  </joint>

  <!-- Head -->
  <link name="head">
    <visual>
      <origin xyz="0 0 0.15" rpy="0 0 0"/>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
      <material name="white"/>
    </visual>
    <collision>
      <origin xyz="0 0 0.15" rpy="0 0 0"/>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="2.0"/>
      <origin xyz="0 0 0.15" rpy="0 0 0"/>
      <inertia ixx="0.02" ixy="0" ixz="0" iyy="0.02" iyz="0" izz="0.02"/>
    </inertial>
  </link>

  <joint name="neck_joint" type="revolute">
    <parent link="torso"/>
    <child link="head"/>
    <origin xyz="0 0 0.5" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-0.5" upper="0.5" effort="10" velocity="1"/>
  </joint>

  <!-- Left Arm -->
  <link name="left_shoulder">
    <visual>
      <origin xyz="0.15 0.1 0" rpy="0 0 0"/>
      <geometry>
        <cylinder length="0.1" radius="0.05"/>
      </geometry>
      <material name="blue"/>
    </visual>
    <collision>
      <origin xyz="0.15 0.1 0" rpy="0 0 0"/>
      <geometry>
        <cylinder length="0.1" radius="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <origin xyz="0.15 0.1 0" rpy="0 0 0"/>
      <inertia ixx="0.005" ixy="0" ixz="0" iyy="0.005" iyz="0" izz="0.002"/>
    </inertial>
  </link>

  <joint name="left_shoulder_yaw" type="revolute">
    <parent link="torso"/>
    <child link="left_shoulder"/>
    <origin xyz="0.15 0.1 0.3" rpy="0 0 0"/>
    <axis xyz="0 0 1"/>
    <limit lower="-1.57" upper="1.57" effort="50" velocity="2"/>
  </joint>

  <link name="left_upper_arm">
    <visual>
      <origin xyz="0.1 0 -0.15" rpy="1.57 0 0"/>
      <geometry>
        <cylinder length="0.3" radius="0.04"/>
      </geometry>
      <material name="blue"/>
    </visual>
    <collision>
      <origin xyz="0.1 0 -0.15" rpy="1.57 0 0"/>
      <geometry>
        <cylinder length="0.3" radius="0.04"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.5"/>
      <origin xyz="0.1 0 -0.15" rpy="1.57 0 0"/>
      <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <joint name="left_shoulder_pitch" type="revolute">
    <parent link="left_shoulder"/>
    <child link="left_upper_arm"/>
    <origin xyz="0.1 0 0" rpy="0 0 0"/>
    <axis xyz="1 0 0"/>
    <limit lower="-2.0" upper="1.0" effort="50" velocity="2"/>
  </joint>

  <link name="left_lower_arm">
    <visual>
      <origin xyz="0.08 0 -0.15" rpy="1.57 0 0"/>
      <geometry>
        <cylinder length="0.3" radius="0.035"/>
      </geometry>
      <material name="blue"/>
    </visual>
    <collision>
      <origin xyz="0.08 0 -0.15" rpy="1.57 0 0"/>
      <geometry>
        <cylinder length="0.3" radius="0.035"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.2"/>
      <origin xyz="0.08 0 -0.15" rpy="1.57 0 0"/>
      <inertia ixx="0.008" ixy="0" ixz="0" iyy="0.008" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <joint name="left_elbow" type="revolute">
    <parent link="left_upper_arm"/>
    <child link="left_lower_arm"/>
    <origin xyz="0.2 0 -0.3" rpy="0 0 0"/>
    <axis xyz="1 0 0"/>
    <limit lower="-2.5" upper="0.1" effort="40" velocity="2"/>
  </joint>

  <!-- Left Hand -->
  <link name="left_hand">
    <visual>
      <origin xyz="0.06 0 -0.08" rpy="0 0 0"/>
      <geometry>
        <box size="0.12 0.08 0.06"/>
      </geometry>
      <material name="blue"/>
    </visual>
    <collision>
      <origin xyz="0.06 0 -0.08" rpy="0 0 0"/>
      <geometry>
        <box size="0.12 0.08 0.06"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.5"/>
      <origin xyz="0.06 0 -0.08" rpy="0 0 0"/>
      <inertia ixx="0.001" ixy="0" ixz="0" iyy="0.001" iyz="0" izz="0.001"/>
    </inertial>
  </link>

  <joint name="left_wrist" type="revolute">
    <parent link="left_lower_arm"/>
    <child link="left_hand"/>
    <origin xyz="0.16 0 -0.3" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.0" upper="1.0" effort="20" velocity="3"/>
  </joint>

  <!-- Right Arm (similar to left) -->
  <link name="right_shoulder">
    <visual>
      <origin xyz="0.15 -0.1 0" rpy="0 0 0"/>
      <geometry>
        <cylinder length="0.1" radius="0.05"/>
      </geometry>
      <material name="blue"/>
    </visual>
    <collision>
      <origin xyz="0.15 -0.1 0" rpy="0 0 0"/>
      <geometry>
        <cylinder length="0.1" radius="0.05"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1.0"/>
      <origin xyz="0.15 -0.1 0" rpy="0 0 0"/>
      <inertia ixx="0.005" ixy="0" ixz="0" iyy="0.005" iyz="0" izz="0.002"/>
    </inertial>
  </link>

  <joint name="right_shoulder_yaw" type="revolute">
    <parent link="torso"/>
    <child link="right_shoulder"/>
    <origin xyz="0.15 -0.1 0.3" rpy="0 0 0"/>
    <axis xyz="0 0 1"/>
    <limit lower="-1.57" upper="1.57" effort="50" velocity="2"/>
  </joint>

  <!-- Additional links for right arm would continue similarly... -->

  <!-- Left Leg -->
  <link name="left_thigh">
    <visual>
      <origin xyz="0 0 -0.2" rpy="1.57 0 0"/>
      <geometry>
        <cylinder length="0.4" radius="0.06"/>
      </geometry>
      <material name="red"/>
    </visual>
    <collision>
      <origin xyz="0 0 -0.2" rpy="1.57 0 0"/>
      <geometry>
        <cylinder length="0.4" radius="0.06"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="3.0"/>
      <origin xyz="0 0 -0.2" rpy="1.57 0 0"/>
      <inertia ixx="0.04" ixy="0" ixz="0" iyy="0.04" iyz="0" izz="0.005"/>
    </inertial>
  </link>

  <joint name="left_hip" type="revolute">
    <parent link="base_link"/>
    <child link="left_thigh"/>
    <origin xyz="0 0.1 0" rpy="0 0 0"/>
    <axis xyz="1 0 0"/>
    <limit lower="-1.0" upper="1.0" effort="100" velocity="1.5"/>
  </joint>

  <!-- Additional leg links would continue similarly... -->
</robot>
```

## Xacro for Complex URDFs

For complex humanoid robots, **Xacro** (XML Macros) is essential for creating reusable and maintainable URDF files:

```xml
<?xml version="1.0"?>
<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="humanoid_with_xacro">

  <!-- Properties -->
  <xacro:property name="M_PI" value="3.1415926535897931" />
  <xacro:property name="mass_shoulder" value="1.0" />
  <xacro:property name="mass_arm" value="1.5" />

  <!-- Macro for creating arm links -->
  <xacro:macro name="arm_link" params="name parent xyz rpy mass radius length color">
    <link name="${name}">
      <visual>
        <origin xyz="${xyz}" rpy="${rpy}"/>
        <geometry>
          <cylinder length="${length}" radius="${radius}"/>
        </geometry>
        <material name="${color}"/>
      </visual>
      <collision>
        <origin xyz="${xyz}" rpy="${rpy}"/>
        <geometry>
          <cylinder length="${length}" radius="${radius}"/>
        </geometry>
      </collision>
      <inertial>
        <mass value="${mass}"/>
        <origin xyz="${xyz}" rpy="${rpy}"/>
        <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.001"/>
      </inertial>
    </link>
  </xacro:macro>

  <!-- Macro for creating arm joints -->
  <xacro:macro name="arm_joint" params="name type parent child xyz rpy axis lower upper effort velocity">
    <joint name="${name}" type="${type}">
      <parent link="${parent}"/>
      <child link="${child}"/>
      <origin xyz="${xyz}" rpy="${rpy}"/>
      <axis xyz="${axis}"/>
      <limit lower="${lower}" upper="${upper}" effort="${effort}" velocity="${velocity}"/>
    </joint>
  </xacro:macro>

  <!-- Use the macros to create left arm -->
  <xacro:arm_link name="left_shoulder" parent="torso"
                  xyz="0.15 0.1 0" rpy="0 0 0"
                  mass="${mass_shoulder}" radius="0.05" length="0.1" color="blue"/>

  <xacro:arm_joint name="left_shoulder_yaw" type="revolute"
                   parent="torso" child="left_shoulder"
                   xyz="0.15 0.1 0.3" rpy="0 0 0" axis="0 0 1"
                   lower="-1.57" upper="1.57" effort="50" velocity="2"/>

  <!-- Base link -->
  <link name="base_link">
    <visual>
      <geometry>
        <box size="0.2 0.2 0.1"/>
      </geometry>
      <material name="grey"/>
    </visual>
    <collision>
      <geometry>
        <box size="0.2 0.2 0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="5.0"/>
      <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/>
    </inertial>
  </link>
</robot>
```

## URDF for Humanoid Robotics Specifics

### Humanoid Joint Limitations

Humanoid robots have specific joint limitations that should be accurately represented:

```xml
<!-- Human-like shoulder joint with realistic limits -->
<joint name="left_shoulder_pitch" type="revolute">
  <parent link="torso"/>
  <child link="left_upper_arm"/>
  <origin xyz="0.15 0.1 0.3" rpy="0 0 0"/>
  <axis xyz="1 0 0"/>
  <!-- Realistic human shoulder limits -->
  <limit lower="-2.0" upper="2.0" effort="100" velocity="2.0"/>
</joint>

<joint name="left_shoulder_roll" type="revolute">
  <parent link="left_upper_arm"/>
  <child link="left_lower_arm"/>
  <origin xyz="0.2 0 0" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <!-- Realistic human arm limits -->
  <limit lower="-1.57" upper="1.57" effort="80" velocity="2.0"/>
</joint>
```

### Sensor Integration

Humanoid robots require various sensors, which are integrated via fixed joints:

```xml
<!-- IMU sensor -->
<link name="imu_link">
  <inertial>
    <mass value="0.01"/>
    <inertia ixx="0.0001" ixy="0" ixz="0" iyy="0.0001" iyz="0" izz="0.0001"/>
  </inertial>
</link>

<joint name="imu_joint" type="fixed">
  <parent link="torso"/>
  <child link="imu_link"/>
  <origin xyz="0 0 0.2" rpy="0 0 0"/>
</joint>

<!-- Camera sensors -->
<link name="head_camera_optical_frame"/>
<joint name="head_camera_optical_joint" type="fixed">
  <parent link="head"/>
  <child link="head_camera_optical_frame"/>
  <origin xyz="0.05 0 0.05" rpy="${-M_PI/2} 0 ${-M_PI/2}"/>
</joint>
```

## Validation and Tools

### URDF Validation

Always validate your URDF files:

```bash
# Check URDF syntax
check_urdf /path/to/robot.urdf

# Visualize the robot
urdf_to_graphiz /path/to/robot.urdf
```

### Common URDF Issues

1. **Mass and Inertia**: Ensure all links have proper mass and inertia values
2. **Joint Limits**: Set realistic limits based on hardware constraints
3. **Collision Geometry**: Use simplified shapes for better simulation performance
4. **Transforms**: Verify all transforms are correctly specified
5. **Tree Structure**: URDF must form a tree (no loops)

## Integration with ROS 2

URDF integrates with ROS 2 through various packages:

- **robot_state_publisher**: Publishes joint states to tf transforms
- **joint_state_publisher**: Publishes joint state messages
- **gazebo_ros_pkgs**: Provides Gazebo integration
- **rviz2**: Visualizes the robot model

Example launch file to load URDF:

```python
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node

def generate_launch_description():
    urdf_file = LaunchConfiguration('urdf_file', default='humanoid.urdf')

    robot_state_publisher = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        parameters=[
            {'robot_description': open(urdf_file).read()}
        ]
    )

    return LaunchDescription([
        DeclareLaunchArgument('urdf_file', default_value='humanoid.urdf'),
        robot_state_publisher
    ])
```

URDF provides the essential foundation for humanoid robot modeling in ROS 2, enabling simulation, visualization, and control. Properly designed URDF models are crucial for creating realistic and functional humanoid robot systems.