# Humanoid Simulation Using URDF and SDF

## Overview

Humanoid robot simulation requires precise modeling of complex kinematic structures with multiple degrees of freedom. Gazebo uses SDF (Simulation Description Format) as its native format, but can also work with URDF (Unified Robot Description Format) models. Understanding both formats and their integration is crucial for effective humanoid robot simulation.

## URDF vs SDF Comparison

### URDF (Unified Robot Description Format)
- **Purpose**: Robot description for ROS
- **Format**: XML-based
- **Focus**: Kinematic structure and basic visual/collision properties
- **Best for**: Robot model definition and ROS integration

### SDF (Simulation Description Format)
- **Purpose**: Complete simulation description
- **Format**: XML-based
- **Focus**: Physics properties, sensors, plugins, and simulation parameters
- **Best for**: Complete simulation environment setup

## URDF to SDF Conversion Process

### Automatic Conversion

Gazebo can automatically convert URDF to SDF using the `libgazebo_ros_factory.so` plugin:

```xml
<!-- In your URDF -->
<gazebo>
  <plugin name="robot_state_publisher" filename="libgazebo_ros_state.so">
    <ros>
      <namespace>/my_robot</namespace>
    </ros>
    <state_publisher>joint_states</state_publisher>
  </plugin>
</gazebo>
```

### Manual SDF Creation

For more control, create SDF files directly:

```xml
<?xml version="1.0" ?>
<sdf version="1.7">
  <model name="humanoid_robot">
    <!-- Links -->
    <link name="base_link">
      <pose>0 0 1.0 0 0 0</pose>
      <inertial>
        <mass>10.0</mass>
        <inertia>
          <ixx>0.4</ixx>
          <ixy>0.0</ixy>
          <ixz>0.0</ixz>
          <iyy>0.4</iyy>
          <iyz>0.0</iyz>
          <izz>0.4</izz>
        </inertia>
      </inertial>

      <visual name="base_visual">
        <geometry>
          <box>
            <size>0.5 0.5 0.2</size>
          </box>
        </geometry>
        <material>
          <ambient>0.8 0.8 0.8 1</ambient>
          <diffuse>0.8 0.8 0.8 1</diffuse>
        </material>
      </visual>

      <collision name="base_collision">
        <geometry>
          <box>
            <size>0.5 0.5 0.2</size>
          </box>
        </geometry>
      </collision>
    </link>

    <!-- Joints -->
    <joint name="hip_joint" type="revolute">
      <parent>base_link</parent>
      <child>left_leg</child>
      <axis>
        <xyz>0 1 0</xyz>
        <limit>
          <lower>-1.57</lower>
          <upper>1.57</upper>
          <effort>100</effort>
          <velocity>1</velocity>
        </limit>
      </axis>
    </joint>
  </model>
</sdf>
```

## Humanoid-Specific Considerations

### Kinematic Chain Definition

Humanoid robots require careful kinematic chain definition:

```xml
<!-- Example humanoid skeleton -->
<!-- Torso -->
<link name="torso">
  <inertial>
    <mass>5.0</mass>
    <origin xyz="0 0 0.2" rpy="0 0 0"/>
    <inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/>
  </inertial>
  <visual>
    <origin xyz="0 0 0.2" rpy="0 0 0"/>
    <geometry>
      <box size="0.2 0.3 0.4"/>
    </geometry>
  </visual>
  <collision>
    <origin xyz="0 0 0.2" rpy="0 0 0"/>
    <geometry>
      <box size="0.2 0.3 0.4"/>
    </geometry>
  </collision>
</link>
```

### Joint Limitations and Safety

```xml
<!-- Hip joint with safety limits -->
<joint name="left_hip_pitch" type="revolute">
  <parent>torso</parent>
  <child>left_thigh</child>
  <origin xyz="0.05 -0.1 -0.2" rpy="0 0 0"/>
  <axis xyz="1 0 0"/>
  <limit lower="-0.5" upper="0.5" effort="200" velocity="2"/>
  <!-- Safety limits for humanoid -->
  <safety_controller k_position="10" k_velocity="1.5"
                    soft_lower_limit="-0.4" soft_upper_limit="0.4"/>
</joint>
```

## Sensor Integration in Simulation

### IMU Sensor for Balance

```xml
<gazebo reference="torso">
  <sensor name="imu_sensor" type="imu">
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
    <plugin name="imu_plugin" filename="libgazebo_ros_imu.so">
      <ros>
        <namespace>/my_humanoid</namespace>
        <remapping>~/out:=imu/data</remapping>
      </ros>
      <frame_name>torso</frame_name>
    </plugin>
  </sensor>
</gazebo>
```

### Camera Sensor for Vision

```xml
<gazebo reference="head">
  <sensor name="camera_sensor" type="camera">
    <update_rate>30</update_rate>
    <camera name="head_camera">
      <horizontal_fov>1.047</horizontal_fov>
      <image>
        <width>640</width>
        <height>480</height>
        <format>R8G8B8</format>
      </image>
      <clip>
        <near>0.1</near>
        <far>100</far>
      </clip>
    </camera>
    <plugin name="camera_plugin" filename="libgazebo_ros_camera.so">
      <ros>
        <namespace>/my_humanoid</namespace>
        <remapping>image_raw:=camera/image_raw</remapping>
        <remapping>camera_info:=camera/camera_info</remapping>
      </ros>
    </plugin>
  </sensor>
</gazebo>
```

## Physics Properties for Humanoid Robots

### Inertial Properties

Accurate inertial properties are crucial for humanoid balance:

```xml
<!-- Properly calculated inertia tensors -->
<link name="left_foot">
  <inertial>
    <mass>0.8</mass>
    <origin xyz="0.05 0 -0.02" rpy="0 0 0"/>
    <inertia
      ixx="0.001" ixy="0" ixz="0"
      iyy="0.002" iyz="0"
      izz="0.0015"/>
  </inertial>
</link>
```

### Contact Properties

```xml
<gazebo reference="left_foot">
  <collision name="left_foot_collision">
    <surface>
      <contact>
        <ode>
          <kp>1e6</kp>  <!-- Contact stiffness -->
          <kd>1e3</kd>  <!-- Contact damping -->
          <max_vel>100</max_vel>
          <min_depth>0.001</min_depth>
        </ode>
      </contact>
      <friction>
        <ode>
          <mu>0.8</mu>  <!-- Static friction -->
          <mu2>0.8</mu2> <!-- Dynamic friction -->
        </ode>
      </friction>
    </surface>
  </collision>
</gazebo>
```

## Gazebo-ROS Integration

### Robot State Publisher

```xml
<gazebo>
  <plugin name="robot_state_publisher" filename="libgazebo_ros_state.so">
    <ros>
      <namespace>/my_humanoid</namespace>
    </ros>
    <update_rate>50</update_rate>
    <tf_prefix>my_humanoid</tf_prefix>
  </plugin>
</gazebo>
```

### Joint State Publisher

```xml
<gazebo>
  <plugin name="joint_state_publisher" filename="libgazebo_ros_joint_state_publisher.so">
    <ros>
      <namespace>/my_humanoid</namespace>
      <remapping>joint_states:=/my_humanoid/joint_states</remapping>
    </ros>
    <update_rate>50</update_rate>
    <joint_name>left_hip_pitch</joint_name>
    <joint_name>left_knee</joint_name>
    <joint_name>left_ankle</joint_name>
    <!-- Add all joint names -->
  </plugin>
</gazebo>
```

## Best Practices for Humanoid Simulation

### Model Optimization

1. **Simplified Collision Models**: Use simple shapes for collision detection
2. **Detailed Visual Models**: Use complex meshes only for visualization
3. **Appropriate Mass Distribution**: Ensure realistic inertial properties
4. **Consistent Units**: Use SI units throughout (meters, kilograms, seconds)

### Simulation Accuracy

1. **Validate Against Real Data**: Compare simulation to real robot measurements
2. **Iterative Refinement**: Start simple and add complexity gradually
3. **Physics Parameter Tuning**: Adjust parameters to match real-world behavior
4. **Sensor Noise Modeling**: Include realistic noise models for sensors

### Performance Optimization

1. **Reduced Update Rates**: Lower rates for less critical sensors
2. **Selective Physics**: Disable physics for static objects
3. **LOD Models**: Use level-of-detail models when appropriate
4. **Efficient World Design**: Simplify environment where possible

## Troubleshooting Common Issues

### Model Instability
- Check mass and inertia properties
- Verify joint limits and constraints
- Adjust physics engine parameters
- Ensure proper base link configuration

### Sensor Inaccuracy
- Validate sensor parameters against real hardware
- Check coordinate frame definitions
- Verify noise model settings
- Confirm update rates and timing

### Performance Problems
- Profile physics update rates
- Optimize collision geometries
- Consider fixed-step simulation
- Monitor CPU/GPU usage

## Learning Objectives Achieved

After understanding this concept, you should be able to:
- Convert between URDF and SDF formats for humanoid robots
- Define appropriate inertial properties for humanoid links
- Integrate sensors into humanoid robot models
- Configure physics properties for realistic simulation
- Apply best practices for humanoid simulation accuracy

**Difficulty**: Advanced