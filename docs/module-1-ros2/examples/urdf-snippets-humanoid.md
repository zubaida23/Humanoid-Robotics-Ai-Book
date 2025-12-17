# Sample URDF Snippets for Humanoid Robot Models

## Introduction

This section provides practical URDF (Unified Robot Description Format) code snippets that demonstrate how to model various components of humanoid robots. These snippets follow ROS 2 best practices and can be used as building blocks for creating complete humanoid robot models.

## Basic Humanoid Torso Structure

### Simple Torso with Head

```xml
<?xml version="1.0"?>
<robot name="simple_humanoid_torso">
  <!-- Materials -->
  <material name="white">
    <color rgba="1 1 1 1"/>
  </material>
  <material name="black">
    <color rgba="0 0 0 1"/>
  </material>
  <material name="gray">
    <color rgba="0.5 0.5 0.5 1"/>
  </material>

  <!-- Base link (pelvis) -->
  <link name="base_link">
    <visual>
      <origin xyz="0 0 0" rpy="0 0 0"/>
      <geometry>
        <box size="0.2 0.2 0.1"/>
      </geometry>
      <material name="gray"/>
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
      <material name="white"/>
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

  <!-- IMU sensor in head -->
  <link name="imu_link">
    <inertial>
      <mass value="0.01"/>
      <inertia ixx="0.0001" ixy="0" ixz="0" iyy="0.0001" iyz="0" izz="0.0001"/>
    </inertial>
  </link>

  <joint name="imu_joint" type="fixed">
    <parent link="head"/>
    <child link="imu_link"/>
    <origin xyz="0 0 0.05" rpy="0 0 0"/>
  </joint>
</robot>
```

## Arm Structure Examples

### Left Arm with 6 DOF

```xml
<!-- Left Shoulder Group -->
<link name="left_shoulder">
  <visual>
    <origin xyz="0.15 0.1 0" rpy="0 0 0"/>
    <geometry>
      <cylinder length="0.1" radius="0.05"/>
    </geometry>
    <material name="gray"/>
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
    <material name="gray"/>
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
    <material name="gray"/>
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
    <material name="gray"/>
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

<joint name="left_wrist_pitch" type="revolute">
  <parent link="left_lower_arm"/>
  <child link="left_hand"/>
  <origin xyz="0.16 0 -0.3" rpy="0 0 0"/>
  <axis xyz="1 0 0"/>
  <limit lower="-1.0" upper="1.0" effort="20" velocity="3"/>
</joint>

<joint name="left_wrist_yaw" type="revolute">
  <parent link="left_hand"/>
  <child link="left_hand_end"/>
  <origin xyz="0.06 0 -0.08" rpy="0 0 0"/>
  <axis xyz="0 0 1"/>
  <limit lower="-1.57" upper="1.57" effort="15" velocity="3"/>
</joint>

<link name="left_hand_end">
  <inertial>
    <mass value="0.01"/>
    <inertia ixx="0.0001" ixy="0" ixz="0" iyy="0.0001" iyz="0" izz="0.0001"/>
  </inertial>
</link>
```

## Leg Structure Examples

### Single Leg with 6 DOF

```xml
<!-- Left Hip Group -->
<link name="left_hip">
  <visual>
    <origin xyz="0 -0.05 -0.05" rpy="0 0 0"/>
    <geometry>
      <box size="0.1 0.15 0.1"/>
    </geometry>
    <material name="black"/>
  </visual>
  <collision>
    <origin xyz="0 -0.05 -0.05" rpy="0 0 0"/>
    <geometry>
      <box size="0.1 0.15 0.1"/>
    </geometry>
  </collision>
  <inertial>
    <mass value="2.0"/>
    <origin xyz="0 -0.05 -0.05" rpy="0 0 0"/>
    <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.01"/>
  </inertial>
</link>

<joint name="left_hip_yaw" type="revolute">
  <parent link="base_link"/>
  <child link="left_hip"/>
  <origin xyz="0 0.1 0" rpy="0 0 0"/>
  <axis xyz="0 0 1"/>
  <limit lower="-0.5" upper="0.5" effort="100" velocity="1.5"/>
</joint>

<link name="left_thigh">
  <visual>
    <origin xyz="0 0 -0.2" rpy="1.57 0 0"/>
    <geometry>
      <cylinder length="0.4" radius="0.06"/>
    </geometry>
    <material name="black"/>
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

<joint name="left_hip_pitch" type="revolute">
  <parent link="left_hip"/>
  <child link="left_thigh"/>
  <origin xyz="0 0 0" rpy="0 0 0"/>
  <axis xyz="1 0 0"/>
  <limit lower="-1.57" upper="0.5" effort="150" velocity="1.0"/>
</joint>

<link name="left_shin">
  <visual>
    <origin xyz="0 0 -0.2" rpy="1.57 0 0"/>
    <geometry>
      <cylinder length="0.4" radius="0.055"/>
    </geometry>
    <material name="black"/>
  </visual>
  <collision>
    <origin xyz="0 0 -0.2" rpy="1.57 0 0"/>
    <geometry>
      <cylinder length="0.4" radius="0.055"/>
    </geometry>
  </collision>
  <inertial>
    <mass value="2.5"/>
    <origin xyz="0 0 -0.2" rpy="1.57 0 0"/>
    <inertia ixx="0.03" ixy="0" ixz="0" iyy="0.03" iyz="0" izz="0.004"/>
  </inertial>
</link>

<joint name="left_knee" type="revolute">
  <parent link="left_thigh"/>
  <child link="left_shin"/>
  <origin xyz="0 0 -0.4" rpy="0 0 0"/>
  <axis xyz="1 0 0"/>
  <limit lower="0" upper="2.0" effort="150" velocity="1.0"/>
</joint>

<link name="left_foot">
  <visual>
    <origin xyz="0.05 0 -0.05" rpy="0 0 0"/>
    <geometry>
      <box size="0.2 0.1 0.1"/>
    </geometry>
    <material name="black"/>
  </visual>
  <collision>
    <origin xyz="0.05 0 -0.05" rpy="0 0 0"/>
    <geometry>
      <box size="0.2 0.1 0.1"/>
    </geometry>
  </collision>
  <inertial>
    <mass value="1.0"/>
    <origin xyz="0.05 0 -0.05" rpy="0 0 0"/>
    <inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.01"/>
  </inertial>
</link>

<joint name="left_ankle" type="revolute">
  <parent link="left_shin"/>
  <child link="left_foot"/>
  <origin xyz="0 0 -0.4" rpy="0 0 0"/>
  <axis xyz="1 0 0"/>
  <limit lower="-0.5" upper="0.5" effort="50" velocity="1.0"/>
</joint>

<!-- Right leg would follow similar pattern with negative Y offsets -->
```

## Sensor Integration Examples

### Camera Integration

```xml
<!-- Head camera -->
<link name="head_camera">
  <visual>
    <origin xyz="0.05 0 0.05" rpy="0 0 0"/>
    <geometry>
      <cylinder length="0.02" radius="0.01"/>
    </geometry>
    <material name="black"/>
  </visual>
  <inertial>
    <mass value="0.05"/>
    <inertia ixx="0.00001" ixy="0" ixz="0" iyy="0.00001" iyz="0" izz="0.00001"/>
  </inertial>
</link>

<joint name="head_camera_joint" type="fixed">
  <parent link="head"/>
  <child link="head_camera"/>
  <origin xyz="0.05 0 0.05" rpy="0 0 0"/>
</joint>

<!-- Camera optical frame (for ROS conventions) -->
<link name="head_camera_optical_frame"/>

<joint name="head_camera_optical_joint" type="fixed">
  <parent link="head_camera"/>
  <child link="head_camera_optical_frame"/>
  <origin xyz="0 0 0" rpy="-1.5708 0 -1.5708"/>
</joint>
```

### IMU Integration

```xml
<!-- IMU in torso for balance sensing -->
<link name="torso_imu">
  <inertial>
    <mass value="0.01"/>
    <inertia ixx="0.0001" ixy="0" ixz="0" iyy="0.0001" iyz="0" izz="0.0001"/>
  </inertial>
</link>

<joint name="torso_imu_joint" type="fixed">
  <parent link="torso"/>
  <child link="torso_imu"/>
  <origin xyz="0 0 0.2" rpy="0 0 0"/>
</joint>
```

### Force/Torque Sensors

```xml
<!-- Force/torque sensor in wrist -->
<link name="left_wrist_force_torque_sensor">
  <inertial>
    <mass value="0.1"/>
    <inertia ixx="0.001" ixy="0" ixz="0" iyy="0.001" iyz="0" izz="0.001"/>
  </inertial>
</link>

<joint name="left_wrist_force_torque_joint" type="fixed">
  <parent link="left_hand"/>
  <child link="left_wrist_force_torque_sensor"/>
  <origin xyz="0.06 0 -0.08" rpy="0 0 0"/>
</joint>
```

## Complete Minimal Humanoid Example

```xml
<?xml version="1.0"?>
<robot name="minimal_humanoid" xmlns:xacro="http://www.ros.org/wiki/xacro">
  <!-- Materials -->
  <material name="white">
    <color rgba="1 1 1 1"/>
  </material>
  <material name="black">
    <color rgba="0 0 0 1"/>
  </material>
  <material name="gray">
    <color rgba="0.5 0.5 0.5 1"/>
  </material>

  <!-- Base link -->
  <link name="base_link">
    <visual>
      <origin xyz="0 0 0" rpy="0 0 0"/>
      <geometry>
        <box size="0.2 0.2 0.1"/>
      </geometry>
      <material name="gray"/>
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
      <material name="white"/>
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
      <material name="gray"/>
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
      <material name="gray"/>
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
      <material name="gray"/>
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

  <!-- Sensors -->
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

  <!-- Transmission interfaces for simulation -->
  <transmission name="left_shoulder_yaw_trans">
    <type>transmission_interface/SimpleTransmission</type>
    <joint name="left_shoulder_yaw">
      <hardwareInterface>hardware_interface/EffortJointInterface</hardwareInterface>
    </joint>
    <actuator name="left_shoulder_yaw_motor">
      <hardwareInterface>hardware_interface/EffortJointInterface</hardwareInterface>
      <mechanicalReduction>1</mechanicalReduction>
    </actuator>
  </transmission>

  <transmission name="left_shoulder_pitch_trans">
    <type>transmission_interface/SimpleTransmission</type>
    <joint name="left_shoulder_pitch">
      <hardwareInterface>hardware_interface/EffortJointInterface</hardwareInterface>
    </joint>
    <actuator name="left_shoulder_pitch_motor">
      <hardwareInterface>hardware_interface/EffortJointInterface</hardwareInterface>
      <mechanicalReduction>1</mechanicalReduction>
    </actuator>
  </transmission>

  <transmission name="left_elbow_trans">
    <type>transmission_interface/SimpleTransmission</type>
    <joint name="left_elbow">
      <hardwareInterface>hardware_interface/EffortJointInterface</hardwareInterface>
    </joint>
    <actuator name="left_elbow_motor">
      <hardwareInterface>hardware_interface/EffortJointInterface</hardwareInterface>
      <mechanicalReduction>1</mechanicalReduction>
    </actuator>
  </transmission>
</robot>
```

## Xacro Macros for Reusability

### Reusable Arm Macro

```xml
<?xml version="1.0"?>
<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="arm_macros">

  <!-- Macro for creating humanoid arms -->
  <xacro:macro name="humanoid_arm" params="side parent_link position_x position_y position_z shoulder_yaw_limit shoulder_pitch_limit elbow_limit">
    <!-- Shoulder -->
    <link name="${side}_shoulder">
      <visual>
        <origin xyz="${position_x} ${position_y} 0" rpy="0 0 0"/>
        <geometry>
          <cylinder length="0.1" radius="0.05"/>
        </geometry>
        <material name="gray"/>
      </visual>
      <collision>
        <origin xyz="${position_x} ${position_y} 0" rpy="0 0 0"/>
        <geometry>
          <cylinder length="0.1" radius="0.05"/>
        </geometry>
      </collision>
      <inertial>
        <mass value="1.0"/>
        <origin xyz="${position_x} ${position_y} 0" rpy="0 0 0"/>
        <inertia ixx="0.005" ixy="0" ixz="0" iyy="0.005" iyz="0" izz="0.002"/>
      </inertial>
    </link>

    <joint name="${side}_shoulder_yaw" type="revolute">
      <parent link="${parent_link}"/>
      <child link="${side}_shoulder"/>
      <origin xyz="${position_x} ${position_y} ${position_z}" rpy="0 0 0"/>
      <axis xyz="0 0 1"/>
      <limit lower="${-shoulder_yaw_limit}" upper="${shoulder_yaw_limit}" effort="50" velocity="2"/>
    </joint>

    <!-- Upper arm -->
    <link name="${side}_upper_arm">
      <visual>
        <origin xyz="0.1 0 -0.15" rpy="1.57 0 0"/>
        <geometry>
          <cylinder length="0.3" radius="0.04"/>
        </geometry>
        <material name="gray"/>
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

    <joint name="${side}_shoulder_pitch" type="revolute">
      <parent link="${side}_shoulder"/>
      <child link="${side}_upper_arm"/>
      <origin xyz="0.1 0 0" rpy="0 0 0"/>
      <axis xyz="1 0 0"/>
      <limit lower="${-shoulder_pitch_limit}" upper="${shoulder_pitch_limit}" effort="50" velocity="2"/>
    </joint>

    <!-- Lower arm -->
    <link name="${side}_lower_arm">
      <visual>
        <origin xyz="0.08 0 -0.15" rpy="1.57 0 0"/>
        <geometry>
          <cylinder length="0.3" radius="0.035"/>
        </geometry>
        <material name="gray"/>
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

    <joint name="${side}_elbow" type="revolute">
      <parent link="${side}_upper_arm"/>
      <child link="${side}_lower_arm"/>
      <origin xyz="0.2 0 -0.3" rpy="0 0 0"/>
      <axis xyz="1 0 0"/>
      <limit lower="${-elbow_limit}" upper="0.1" effort="40" velocity="2"/>
    </joint>
  </xacro:macro>

  <!-- Usage example -->
  <xacro:humanoid_arm
    side="left"
    parent_link="torso"
    position_x="0.15"
    position_y="0.1"
    position_z="0.3"
    shoulder_yaw_limit="1.57"
    shoulder_pitch_limit="2.0"
    elbow_limit="2.5" />

  <xacro:humanoid_arm
    side="right"
    parent_link="torso"
    position_x="0.15"
    position_y="-0.1"
    position_z="0.3"
    shoulder_yaw_limit="1.57"
    shoulder_pitch_limit="2.0"
    elbow_limit="2.5" />
</robot>
```

These URDF snippets provide a solid foundation for creating humanoid robot models. They demonstrate proper inertial properties, realistic joint limits, sensor integration, and reusable components using Xacro macros. When building your complete humanoid robot model, combine these components while ensuring proper mass distribution, realistic joint constraints, and appropriate sensor placement for your specific application.