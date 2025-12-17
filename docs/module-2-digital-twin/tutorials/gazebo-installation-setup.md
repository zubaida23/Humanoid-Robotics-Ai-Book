# Tutorial: Gazebo Installation and Setup for Humanoid Robots

This tutorial guides you through installing and setting up Gazebo for humanoid robot simulation, following best practices for simulation-first development.

## Prerequisites

Before starting this tutorial, ensure you have:
- Completed Module 1 (ROS 2 fundamentals)
- Ubuntu 22.04 LTS installed (or Windows with WSL2)
- At least 32GB RAM and an NVIDIA RTX 3080 or equivalent GPU
- ROS 2 Humble Hawksbill installed and working

## Learning Objectives

By the end of this tutorial, you will be able to:
- Install Gazebo Garden or Fortress for ROS 2 Humble
- Configure Gazebo for humanoid robot simulation
- Launch basic Gazebo worlds and test the installation
- Set up Gazebo-ROS integration packages

## Installing Gazebo

### 1. Add Gazebo Repository

First, add the Gazebo repository to your system:

```bash
# Add Gazebo signing key
wget https://packages.osrfoundation.org/gazebo.gpg -O /tmp/gazebo.gpg
sudo cp /tmp/gazebo.gpg /usr/share/keyrings/

# Add repository to sources list
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/gazebo.gpg] http://packages.osrfoundation.org/gazebo/ubuntu-stable $(source /etc/os-release && echo $UBUNTU_CODENAME) main" | sudo tee /etc/apt/sources.list.d/gazebo.list > /dev/null
```

### 2. Update Package List

```bash
sudo apt update
```

### 3. Install Gazebo Garden

For ROS 2 Humble, install Gazebo Garden (the recommended version):

```bash
sudo apt install gazebo-garden
```

### 4. Install Gazebo ROS Packages

Install the ROS 2 packages that enable Gazebo integration:

```bash
sudo apt install ros-humble-gazebo-ros ros-humble-gazebo-plugins ros-humble-gazebo-dev ros-humble-gazebo-ros-pkgs
```

### 5. Verify Installation

Test that Gazebo is properly installed:

```bash
gazebo --version
```

You should see output similar to:
```
Gazebo 11.x.x (or Gazebo Garden version)
```

## Testing Basic Gazebo Functionality

### 1. Launch Gazebo GUI

```bash
gazebo
```

You should see the Gazebo interface with a default empty world. If you encounter errors, check the troubleshooting section below.

### 2. Install Additional Models

Download additional models for testing:

```bash
# Create directory for models if it doesn't exist
mkdir -p ~/.gazebo/models

# Gazebo will automatically download models as needed
# You can also manually download from https://app.gazebosim.org/
```

## Setting Up Gazebo-ROS Integration

### 1. Create a Test Package

Create a new ROS 2 package for Gazebo testing:

```bash
cd ~/ros2_ws/src
ros2 pkg create --build-type ament_python gazebo_test_pkg --dependencies rclpy std_msgs geometry_msgs sensor_msgs gazebo_ros_pkgs
```

### 2. Configure the Package

Update the `package.xml` file in `~/ros2_ws/src/gazebo_test_pkg/package.xml`:

```xml
<?xml version="1.0"?>
<?xml-model href="http://download.ros.org/schema/package_format3.xsd" schematypens="http://www.w3.org/2001/XMLSchema"?>
<package format="3">
  <name>gazebo_test_pkg</name>
  <version>0.0.0</version>
  <description>Test package for Gazebo integration with humanoid robots</description>
  <maintainer email="your.email@example.com">Your Name</maintainer>
  <license>Apache License 2.0</license>

  <depend>rclpy</depend>
  <depend>std_msgs</depend>
  <depend>geometry_msgs</depend>
  <depend>sensor_msgs</depend>
  <depend>gazebo_ros_pkgs</depend>
  <depend>gazebo_plugins</depend>
  <depend>gazebo_dev</depend>

  <test_depend>ament_copyright</test_depend>
  <test_depend>ament_flake8</test_depend>
  <test_depend>ament_pep257</test_depend>
  <test_depend>python3-pytest</test_depend>

  <export>
    <build_type>ament_python</build_type>
  </export>
</package>
```

### 3. Create a Launch File

Create a directory for launch files:

```bash
mkdir -p ~/ros2_ws/src/gazebo_test_pkg/launch
```

Create `~/ros2_ws/src/gazebo_test_pkg/launch/basic_gazebo_launch.py`:

```python
#!/usr/bin/env python3
# File: basic_gazebo_launch.py
# Description: Basic launch file for Gazebo integration
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 2 - The Digital Twin (Gazebo & Unity)

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, ExecuteProcess
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare


def generate_launch_description():
    """Generate the launch description for basic Gazebo setup."""
    # Declare launch arguments
    world_arg = DeclareLaunchArgument(
        'world',
        default_value='empty',
        description='Choose one of the world files from `/usr/share/gazebo-11/worlds` or custom worlds'
    )

    # Get launch configurations
    world = LaunchConfiguration('world')

    return LaunchDescription([
        # Launch arguments
        world_arg,

        # Launch Gazebo server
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
    ])
```

## Creating Your First Gazebo World

### 1. Create World Directory

```bash
mkdir -p ~/ros2_ws/src/gazebo_test_pkg/worlds
```

### 2. Create a Basic World File

Create `~/ros2_ws/src/gazebo_test_pkg/worlds/basic_humanoid_world.sdf`:

```xml
<?xml version="1.0" ?>
<sdf version="1.7">
  <world name="basic_humanoid_world">
    <!-- Include a ground plane -->
    <include>
      <uri>model://ground_plane</uri>
    </include>

    <!-- Include sun for lighting -->
    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Create a simple box model -->
    <model name="simple_box">
      <pose>0 0 0.5 0 0 0</pose>
      <link name="link">
        <pose>0 0 0 0 0 0</pose>
        <collision name="collision">
          <geometry>
            <box>
              <size>1 1 1</size>
            </box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box>
              <size>1 1 1</size>
            </geometry>
        </visual>
        <inertial>
          <mass>1.0</mass>
          <inertia>
            <ixx>0.166667</ixx>
            <ixy>0</ixy>
            <ixz>0</ixz>
            <iyy>0.166667</iyy>
            <iyz>0</iyz>
            <izz>0.166667</izz>
          </inertia>
        </inertial>
      </link>
    </model>

    <!-- Physics engine configuration -->
    <physics name="1ms" type="ode">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1</real_time_factor>
      <real_time_update_rate>1000</real_time_update_rate>
    </physics>
  </world>
</sdf>
```

## Testing the Setup

### 1. Build Your Package

```bash
cd ~/ros2_ws
colcon build --packages-select gazebo_test_pkg
source install/setup.bash
```

### 2. Launch the Basic World

```bash
ros2 launch gazebo_test_pkg basic_gazebo_launch.py world:=basic_humanoid_world.sdf
```

You should see Gazebo launch with your custom world containing a simple box.

### 3. Verify ROS Integration

Open a new terminal and check for ROS topics:

```bash
source ~/ros2_ws/install/setup.bash
ros2 topic list
```

You should see Gazebo-related topics like `/clock`, `/gazebo/model_states`, etc.

## Humanoid-Specific Setup

### 1. Install Humanoid Robot Models

For humanoid robot simulation, you may want to install additional packages:

```bash
# Install example robot models
sudo apt install ros-humble-ros-gz ros-humble-ros-gz-bridge ros-humble-joint-state-publisher ros-humble-robot-state-publisher
```

### 2. Create a Humanoid Robot Launch File

Create `~/ros2_ws/src/gazebo_test_pkg/launch/humanoid_robot_launch.py`:

```python
#!/usr/bin/env python3
# File: humanoid_robot_launch.py
# Description: Launch file for humanoid robot in Gazebo
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 2 - The Digital Twin (Gazebo & Unity)

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription, ExecuteProcess
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution, TextSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare


def generate_launch_description():
    """Generate the launch description for humanoid robot in Gazebo."""
    # Declare launch arguments
    model_arg = DeclareLaunchArgument(
        'model',
        default_value='simple_humanoid.urdf',
        description='Robot model file to load'
    )

    use_rviz_arg = DeclareLaunchArgument(
        'use_rviz',
        default_value='true',
        description='Whether to launch RViz'
    )

    # Get launch configurations
    model = LaunchConfiguration('model')
    use_rviz = LaunchConfiguration('use_rviz')

    return LaunchDescription([
        # Launch arguments
        model_arg,
        use_rviz_arg,

        # Launch Gazebo server with empty world
        ExecuteProcess(
            cmd=['gzserver', '--verbose',
                 PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'worlds', 'basic_humanoid_world.sdf'])],
            output='screen'
        ),

        # Launch Gazebo client (GUI)
        ExecuteProcess(
            cmd=['gzclient', '--verbose'],
            output='screen'
        ),

        # Robot state publisher to broadcast transforms
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            parameters=[
                {'use_sim_time': True},
                {'robot_description':
                 '<robot name="simple_humanoid">' +
                 '<link name="base_link">' +
                 '<visual>' +
                 '<geometry><box size="0.2 0.2 0.2"/></geometry>' +
                 '</visual>' +
                 '<collision>' +
                 '<geometry><box size="0.2 0.2 0.2"/></geometry>' +
                 '</collision>' +
                 '<inertial>' +
                 '<mass value="1.0"/>' +
                 '<inertia ixx="0.01" ixy="0" ixz="0" iyy="0.01" iyz="0" izz="0.01"/>' +
                 '</inertial>' +
                 '</link>' +
                 '</robot>'}
            ],
            output='screen',
        ),

        # Joint state publisher (GUI for testing)
        Node(
            package='joint_state_publisher',
            executable='joint_state_publisher',
            name='joint_state_publisher',
            parameters=[
                {'use_sim_time': True}
            ],
            output='screen',
        ),

        # Launch RViz if requested
        Node(
            condition=IfCondition(use_rviz),
            package='rviz2',
            executable='rviz2',
            name='rviz2',
            arguments=['-d', PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'rviz', 'config.rviz'])],
            output='screen',
        ),
    ])
```

### 3. Create RViz Configuration

Create the RViz directory and configuration:

```bash
mkdir -p ~/ros2_ws/src/gazebo_test_pkg/rviz
```

Create `~/ros2_ws/src/gazebo_test_pkg/rviz/config.rviz`:

```yaml
Panels:
  - Class: rviz_common/Displays
    Help Height: 78
    Name: Displays
    Property Tree Widget:
      Expanded:
        - /Global Options1
        - /Status1
        - /RobotModel1
        - /TF1
      Splitter Ratio: 0.5
    Tree Height: 617
  - Class: rviz_common/Selection
    Name: Selection
  - Class: rviz_common/Tool Properties
    Expanded:
      - /2D Goal Pose1
      - /Publish Point1
    Name: Tool Properties
    Splitter Ratio: 0.5886790156364441
  - Class: rviz_common/Views
    Expanded:
      - /Current View1
    Name: Views
    Splitter Ratio: 0.5
Visualization Manager:
  Class: ""
  Displays:
    - Alpha: 0.5
      Cell Size: 1
      Class: rviz_default_plugins/Grid
      Color: 160; 160; 164
      Enabled: true
      Line Style:
        Line Width: 0.029999999329447746
        Value: Lines
      Name: Grid
      Normal Cell Count: 0
      Offset:
        X: 0
        Y: 0
        Z: 0
      Plane: XY
      Plane Cell Count: 10
      Reference Frame: <Fixed Frame>
      Value: true
    - Class: rviz_default_plugins/TF
      Enabled: true
      Frame Timeout: 15
      Frames:
        All Enabled: true
      Marker Scale: 1
      Name: TF
      Show Arrows: true
      Show Axes: true
      Show Names: false
      Tree:
        {}
      Update Interval: 0
      Value: true
    - Alpha: 1
      Class: rviz_default_plugins/RobotModel
      Description File: ""
      Description Source: Topic
      Description Topic:
      Enabled: true
      Name: RobotModel
      Topic: /robot_description
      Update Interval: 0
      Value: true
      Visual Enabled: true
  Enabled: true
  Global Options:
    Background Color: 48; 48; 48
    Fixed Frame: base_link
    Frame Rate: 30
  Name: root
  Tools:
    - Class: rviz_default_plugins/Interact
      Hide Inactive Objects: true
    - Class: rviz_default_plugins/MoveCamera
    - Class: rviz_default_plugins/Select
  Transformation:
    Current:
      Class: rviz_default_plugins/TF
  Value: true
  Views:
    Current:
      Class: rviz_default_plugins/Orbit
      Distance: 10
      Enable Stereo Rendering:
        Stereo Eye Separation: 0.05999999865889549
        Stereo Focal Distance: 1
        Swap Stereo Eyes: false
        Value: false
      Focal Point:
        X: 0
        Y: 0
        Z: 0
      Focal Shape Fixed Size: true
      Focal Shape Size: 0.05000000074505806
      Invert Z Axis: false
      Name: Current View
      Near Clip Distance: 0.009999999776482582
      Pitch: 0.5
      Target Frame: <Fixed Frame>
      Value: Orbit (rviz)
      Yaw: 0.5
    Saved: ~
Window Geometry:
  Displays:
    collapsed: false
  Height: 846
  Hide Left Dock: false
  Hide Right Dock: false
  QMainWindow State: 000000ff00000000fd000000040000000000000156000002f4fc0200000008fb0000001200530065006c0065006300740069006f006e00000001e10000009b0000005c00fffffffb0000001e0054006f006f006c002000500072006f007000650072007400690065007302000001ed000001df00000185000000a3fb000000120056006900650077007300200054006f006f02000001df000002110000018500000122fb000000200054006f006f006c002000500072006f0070006500720074006900650073003203000002880000011d000002210000017afb000000100044006900730070006c006100790073010000003d000002f4000000c900fffffffb0000002000730065006c0065006300740069006f006e00200062007500660066006500720200000138000000aa000025a9000002a0fb00000014005700690064006500530074006500720065006f02000000e6000000d2000003ee0000030bfb0000000c004b0069006e0065006300740200000186000001060000030c00000261000000010000010f000002f4fc0200000003fb0000001e0054006f006f006c002000500072006f00700065007200740069006500730100000041000000780000000000000000fb0000000a00560069006500770073000000003d000002f4000000a400fffffffb0000001200530065006c0065006300740069006f006e010000025a000000b200000000000000000000000200000490000000a9fc0100000001fb0000000a00560069006500770073030000004e00000080000002e10000019700000003000004420000003efc0100000002fb0000000800540069006d00650100000000000004420000000000000000fb0000000800540069006d006501000000000000045000000000000000000000023f000002f400000004000000040000000800000008fc0000000100000002000000010000000a0054006f006f006c00730100000000ffffffff0000000000000000
  Width: 1200
  X: 72
  Y: 60
```

## Troubleshooting

### Common Installation Issues

1. **Gazebo fails to start**:
   ```bash
   # Check if graphics drivers are properly installed
   nvidia-smi
   glxinfo | grep "OpenGL renderer"
   ```

2. **Missing dependencies**:
   ```bash
   # Install additional dependencies if needed
   sudo apt install nvidia-prime nvidia-driver-535 mesa-utils
   ```

3. **ROS-Gazebo integration not working**:
   ```bash
   # Check if gazebo ROS packages are properly installed
   ros2 pkg list | grep gazebo
   ```

4. **Performance issues**:
   ```bash
   # For headless simulation, use gazebo without GUI
   gzserver /usr/share/gazebo-11/worlds/empty.world
   ```

### Verification Steps

1. Check Gazebo installation:
   ```bash
   which gazebo
   which gzserver
   which gzclient
   ```

2. Check ROS packages:
   ```bash
   ros2 pkg list | grep gazebo
   ```

3. Test basic simulation:
   ```bash
   gzserver --version
   ```

## Next Steps

Now that you have Gazebo properly installed and configured, proceed to the next tutorial: "Creating Your First Gazebo Simulation Environment" to learn how to build more complex simulation worlds for humanoid robots.

## Learning Objectives Achieved

After completing this tutorial, you should be able to:
- Install Gazebo Garden with ROS 2 integration
- Configure basic Gazebo environments for humanoid simulation
- Launch and test Gazebo worlds with ROS integration
- Troubleshoot common installation issues

**Difficulty**: Beginner
**Estimated Time**: 45-60 minutes