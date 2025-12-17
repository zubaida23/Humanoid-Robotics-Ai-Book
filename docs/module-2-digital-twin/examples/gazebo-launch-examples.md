# Complete Gazebo Launch File Examples

This document provides complete, production-ready examples of Gazebo launch files for humanoid robot simulation, demonstrating best practices and advanced configurations.

## Basic Gazebo Launch with Robot

```python
#!/usr/bin/env python3
# File: basic_robot_gazebo_launch.py
# Description: Basic launch file for robot in Gazebo environment
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 2 - The Digital Twin (Gazebo & Unity)

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, ExecuteProcess, RegisterEventHandler
from launch.event_handlers import OnProcessExit
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare


def generate_launch_description():
    """Generate basic robot in Gazebo launch description."""
    # Declare launch arguments
    robot_name_arg = DeclareLaunchArgument(
        'robot_name',
        default_value='humanoid_robot',
        description='Name of the robot'
    )

    world_arg = DeclareLaunchArgument(
        'world',
        default_value='empty',
        description='Choose one of the world files from `/usr/share/gazebo-11/worlds`'
    )

    use_rviz_arg = DeclareLaunchArgument(
        'use_rviz',
        default_value='true',
        description='Whether to launch RViz'
    )

    # Get launch configurations
    robot_name = LaunchConfiguration('robot_name')
    world = LaunchConfiguration('world')
    use_rviz = LaunchConfiguration('use_rviz')

    return LaunchDescription([
        # Launch arguments
        robot_name_arg,
        world_arg,
        use_rviz_arg,

        # Launch Gazebo server
        ExecuteProcess(
            cmd=['gzserver', '--verbose', '-u',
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
                 '<robot name="simple_humanoid">' +
                 '<link name="base_link">' +
                 '<visual><geometry><box size="0.3 0.2 0.1"/></geometry></visual>' +
                 '<collision><geometry><box size="0.3 0.2 0.1"/></geometry></collision>' +
                 '<inertial><mass value="5.0"/><inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/></inertial>' +
                 '</link>' +
                 '</robot>'}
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

        # RViz2 (optional)
        Node(
            condition=launch.conditions.IfCondition(use_rviz),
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

## Advanced Multi-Robot Launch

```python
#!/usr/bin/env python3
# File: multi_robot_gazebo_launch.py
# Description: Advanced launch file for multiple robots in Gazebo
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 2 - The Digital Twin (Gazebo & Unity)

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, ExecuteProcess, TimerAction
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution, TextSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare


def generate_launch_description():
    """Generate multi-robot Gazebo launch description."""
    # Declare launch arguments
    world_arg = DeclareLaunchArgument(
        'world',
        default_value='multi_robot_world.sdf',
        description='World file with multiple robot spawn points'
    )

    robot1_name_arg = DeclareLaunchArgument(
        'robot1_name',
        default_value='robot1',
        description='Name of the first robot'
    )

    robot2_name_arg = DeclareLaunchArgument(
        'robot2_name',
        default_value='robot2',
        description='Name of the second robot'
    )

    # Get launch configurations
    world = LaunchConfiguration('world')
    robot1_name = LaunchConfiguration('robot1_name')
    robot2_name = LaunchConfiguration('robot2_name')

    return LaunchDescription([
        # Launch arguments
        world_arg,
        robot1_name_arg,
        robot2_name_arg,

        # Launch Gazebo server with world
        ExecuteProcess(
            cmd=['gzserver', '--verbose',
                 PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'worlds', world])],
            output='screen'
        ),

        # Launch Gazebo client (GUI) after server is ready
        TimerAction(
            period=2.0,
            actions=[
                ExecuteProcess(
                    cmd=['gzclient', '--verbose'],
                    output='screen'
                )
            ]
        ),

        # Robot 1 - State Publisher
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name=[robot1_name, '_robot_state_publisher'],
            namespace=robot1_name,
            parameters=[
                {'use_sim_time': True},
                {'robot_description':
                 '<robot name="robot1">' +
                 '<link name="base_link">' +
                 '<visual><geometry><box size="0.3 0.2 0.1"/></geometry></visual>' +
                 '<collision><geometry><box size="0.3 0.2 0.1"/></geometry></collision>' +
                 '<inertial><mass value="5.0"/><inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/></inertial>' +
                 '</link>' +
                 '</robot>'}
            ],
            output='screen',
        ),

        # Robot 2 - State Publisher
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name=[robot2_name, '_robot_state_publisher'],
            namespace=robot2_name,
            parameters=[
                {'use_sim_time': True},
                {'robot_description':
                 '<robot name="robot2">' +
                 '<link name="base_link">' +
                 '<visual><geometry><box size="0.3 0.2 0.1"/></geometry></visual>' +
                 '<collision><geometry><box size="0.3 0.2 0.1"/></geometry></collision>' +
                 '<inertial><mass value="5.0"/><inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/></inertial>' +
                 '</link>' +
                 '</robot>'}
            ],
            output='screen',
        ),

        # Robot 1 - Joint State Publisher
        Node(
            package='joint_state_publisher',
            executable='joint_state_publisher',
            name=[robot1_name, '_joint_state_publisher'],
            namespace=robot1_name,
            parameters=[
                {'use_sim_time': True}
            ],
            output='screen',
        ),

        # Robot 2 - Joint State Publisher
        Node(
            package='joint_state_publisher',
            executable='joint_state_publisher',
            name=[robot2_name, '_joint_state_publisher'],
            namespace=robot2_name,
            parameters=[
                {'use_sim_time': True}
            ],
            output='screen',
        ),

        # RViz2 for visualization
        Node(
            package='rviz2',
            executable='rviz2',
            name='rviz2_multi',
            arguments=['-d', PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'rviz', 'multi_robot_config.rviz'])],
            parameters=[
                {'use_sim_time': True}
            ],
            output='screen',
        ),
    ])
```

## Complex Humanoid Robot with Sensors Launch

```python
#!/usr/bin/env python3
# File: complex_humanoid_gazebo_launch.py
# Description: Complete launch file for humanoid robot with sensors in Gazebo
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 2 - The Digital Twin (Gazebo & Unity)

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, ExecuteProcess, TimerAction, SetEnvironmentVariable
from launch.conditions import IfCondition
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution, PythonExpression
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare


def generate_launch_description():
    """Generate complex humanoid robot in Gazebo launch description."""
    # Declare launch arguments
    world_arg = DeclareLaunchArgument(
        'world',
        default_value='humanoid_lab_world.sdf',
        description='World file for humanoid robot testing'
    )

    robot_name_arg = DeclareLaunchArgument(
        'robot_name',
        default_value='humanoid_robot',
        description='Name of the humanoid robot'
    )

    use_rviz_arg = DeclareLaunchArgument(
        'use_rviz',
        default_value='true',
        description='Whether to launch RViz'
    )

    use_lidar_arg = DeclareLaunchArgument(
        'use_lidar',
        default_value='true',
        description='Whether to include LiDAR sensor'
    )

    use_camera_arg = DeclareLaunchArgument(
        'use_camera',
        default_value='true',
        description='Whether to include camera sensor'
    )

    use_imu_arg = DeclareLaunchArgument(
        'use_imu',
        default_value='true',
        description='Whether to include IMU sensor'
    )

    # Get launch configurations
    world = LaunchConfiguration('world')
    robot_name = LaunchConfiguration('robot_name')
    use_rviz = LaunchConfiguration('use_rviz')
    use_lidar = LaunchConfiguration('use_lidar')
    use_camera = LaunchConfiguration('use_camera')
    use_imu = LaunchConfiguration('use_imu')

    return LaunchDescription([
        # Set environment variables
        SetEnvironmentVariable(name='GAZEBO_MODEL_PATH',
                              value=[PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'models']), ':', '$GAZEBO_MODEL_PATH']),

        # Launch arguments
        world_arg,
        robot_name_arg,
        use_rviz_arg,
        use_lidar_arg,
        use_camera_arg,
        use_imu_arg,

        # Launch Gazebo server with physics parameters
        ExecuteProcess(
            cmd=['gzserver',
                 '--verbose',
                 '--physics-real-time-update-rate', '1000',
                 '--physics-max-step-size', '0.001',
                 PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'worlds', world])],
            output='screen'
        ),

        # Launch Gazebo client (GUI) after a delay to ensure server is ready
        TimerAction(
            period=3.0,
            actions=[
                ExecuteProcess(
                    cmd=['gzclient', '--verbose'],
                    output='screen'
                )
            ]
        ),

        # Robot State Publisher with complete humanoid description
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': True},
                {'robot_description':
                 PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'urdf', 'humanoid_complete.urdf'])}
            ],
            output='screen',
        ),

        # Joint State Publisher with GUI option
        Node(
            package='joint_state_publisher',
            executable='joint_state_publisher',
            name='joint_state_publisher',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': True},
                {'source_list': [PathJoinSubstitution([robot_name, 'joint_states'])]}
            ],
            output='screen',
        ),

        # Gazebo ROS Bridge for advanced control
        Node(
            package='gazebo_ros',
            executable='gazebo_ros_factory',
            name='gazebo_ros_factory',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': True}
            ],
            output='screen',
        ),

        # Navigation stack (if needed)
        Node(
            package='nav2_bringup',
            executable='nav2_bringup',
            name='navigation_server',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': True},
                # Add navigation parameters here
            ],
            output='screen',
        ),

        # Perception pipeline
        Node(
            package='perception_pkg',  # Placeholder for actual perception package
            executable='perception_node',
            name='perception_pipeline',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': True}
            ],
            output='screen',
        ),

        # RViz2 for visualization
        Node(
            condition=IfCondition(use_rviz),
            package='rviz2',
            executable='rviz2',
            name='rviz2',
            arguments=['-d', PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'rviz', 'humanoid_config.rviz'])],
            parameters=[
                {'use_sim_time': True}
            ],
            output='screen',
        ),

        # Sensor data processing nodes (conditional)
        Node(
            condition=IfCondition(use_lidar),
            package='laser_filters',
            executable='scan_to_scan_filter_chain',
            name='laser_filter',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': True}
                # Add filter parameters here
            ],
            output='screen',
        ),

        Node(
            condition=IfCondition(use_camera),
            package='image_proc',
            executable='image_proc',
            name='image_processor',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': True}
            ],
            output='screen',
        ),
    ])
```

## Headless Simulation Launch

```python
#!/usr/bin/env python3
# File: headless_gazebo_launch.py
# Description: Launch file for headless Gazebo simulation (no GUI)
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
    """Generate headless Gazebo simulation launch description."""
    # Declare launch arguments
    world_arg = DeclareLaunchArgument(
        'world',
        default_value='empty',
        description='World file for headless simulation'
    )

    robot_name_arg = DeclareLaunchArgument(
        'robot_name',
        default_value='test_robot',
        description='Name of the robot for headless testing'
    )

    # Get launch configurations
    world = LaunchConfiguration('world')
    robot_name = LaunchConfiguration('robot_name')

    return LaunchDescription([
        # Launch arguments
        world_arg,
        robot_name_arg,

        # Launch Gazebo server only (headless mode)
        ExecuteProcess(
            cmd=['gzserver',
                 '--verbose',
                 '--headless-rendering',  # Enable headless rendering for sensors
                 '--physics-real-time-update-rate', '1000',
                 '--physics-max-step-size', '0.001',
                 PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'worlds', world])],
            output='screen'
        ),

        # Robot State Publisher for headless operation
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': True},
                {'robot_description':
                 '<robot name="test_robot">' +
                 '<link name="base_link">' +
                 '<visual><geometry><box size="0.3 0.2 0.1"/></geometry></visual>' +
                 '<collision><geometry><box size="0.3 0.2 0.1"/></geometry></collision>' +
                 '<inertial><mass value="5.0"/><inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/></inertial>' +
                 '</link>' +
                 '</robot>'}
            ],
            output='screen',
        ),

        # Joint State Publisher for headless operation
        Node(
            package='joint_state_publisher',
            executable='joint_state_publisher',
            name='joint_state_publisher',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': True}
            ],
            output='screen',
        ),

        # Data collection and logging node
        Node(
            package='ros2bag',
            executable='record',
            name='data_recorder',
            arguments=[
                '-o', PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'bags', 'headless_test']),
                '/tf',
                '/tf_static',
                '/joint_states',
                # Add other topics to record
            ],
            output='screen',
        ),
    ])
```

## Performance Optimized Launch

```python
#!/usr/bin/env python3
# File: optimized_gazebo_launch.py
# Description: Launch file optimized for performance in large-scale simulation
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 2 - The Digital Twin (Gazebo & Unity)

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, ExecuteProcess, SetEnvironmentVariable
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare


def generate_launch_description():
    """Generate performance-optimized Gazebo launch description."""
    # Declare launch arguments
    world_arg = DeclareLaunchArgument(
        'world',
        default_value='simple_world.sdf',
        description='Optimized world file for performance testing'
    )

    max_update_rate_arg = DeclareLaunchArgument(
        'max_update_rate',
        default_value='100',
        description='Maximum physics update rate (Hz)'
    )

    real_time_factor_arg = DeclareLaunchArgument(
        'real_time_factor',
        default_value='1.0',
        description='Real time factor for simulation speed'
    )

    # Get launch configurations
    world = LaunchConfiguration('world')
    max_update_rate = LaunchConfiguration('max_update_rate')
    real_time_factor = LaunchConfiguration('real_time_factor')

    return LaunchDescription([
        # Set performance-related environment variables
        SetEnvironmentVariable(name='GAZEBO_RESOURCE_PATH',
                              value=PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'resources'])),
        SetEnvironmentVariable(name='GAZEBO_MODEL_PATH',
                              value=PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'models'])),

        # Launch arguments
        world_arg,
        max_update_rate_arg,
        real_time_factor_arg,

        # Launch Gazebo server with performance optimizations
        ExecuteProcess(
            cmd=['gzserver',
                 '--verbose',
                 '--physics-real-time-update-rate', max_update_rate],
                 '--physics-real-time-factor', real_time_factor,
                 '--physics-max-step-size', '0.01',  # Larger step for performance
                 PathJoinSubstitution([FindPackageShare('gazebo_test_pkg'), 'worlds', world])],
            output='screen'
        ),

        # Optimized robot state publisher (lower update rate)
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='optimized_robot_state_publisher',
            parameters=[
                {'use_sim_time': True},
                {'publish_frequency': 30.0},  # Lower frequency for performance
                {'robot_description':
                 '<robot name="optimized_robot">' +
                 '<link name="base_link">' +
                 '<visual><geometry><box size="0.3 0.2 0.1"/></geometry></visual>' +
                 '<collision><geometry><box size="0.3 0.2 0.1"/></geometry></collision>' +
                 '<inertial><mass value="5.0"/><inertia ixx="0.1" ixy="0" ixz="0" iyy="0.1" iyz="0" izz="0.1"/></inertial>' +
                 '</link>' +
                 '</robot>'}
            ],
            output='screen',
        ),

        # Optimized joint state publisher
        Node(
            package='joint_state_publisher',
            executable='joint_state_publisher',
            name='optimized_joint_state_publisher',
            parameters=[
                {'use_sim_time': True},
                {'rate': 30},  # Lower rate for performance
            ],
            output='screen',
        ),
    ])
```

## Configuration Files

### World File Example

Create `worlds/humanoid_lab_world.sdf`:

```xml
<?xml version="1.0" ?>
<sdf version="1.7">
  <world name="humanoid_lab">
    <!-- Include ground plane -->
    <include>
      <uri>model://ground_plane</uri>
    </include>

    <!-- Include sun -->
    <include>
      <uri>model://sun</uri>
    </include>

    <!-- Lab environment -->
    <model name="lab_table">
      <pose>-2 0 0.5 0 0 0</pose>
      <link name="link">
        <collision name="collision">
          <geometry>
            <box><size>1.5 0.8 0.8</size></box>
          </geometry>
        </collision>
        <visual name="visual">
          <geometry>
            <box><size>1.5 0.8 0.8</size></box>
          </geometry>
          <material>
            <ambient>0.5 0.5 0.5 1</ambient>
            <diffuse>0.7 0.7 0.7 1</diffuse>
          </material>
        </visual>
        <inertial>
          <mass>50.0</mass>
          <inertia><ixx>10</ixx><ixy>0</ixy><ixz>0</ixz><iyy>10</iyy><iyz>0</iyz><izz>10</izz></inertia>
        </inertial>
      </link>
    </model>

    <!-- Physics engine configuration -->
    <physics name="fast_physics" type="ode">
      <max_step_size>0.001</max_step_size>
      <real_time_factor>1</real_time_factor>
      <real_time_update_rate>1000</real_time_update_rate>
      <ode>
        <solver>
          <type>quick</type>
          <iters>10</iters>
          <sor>1.3</sor>
        </solver>
        <constraints>
          <cfm>0.0</cfm>
          <erp>0.2</erp>
          <contact_max_correcting_vel>100.0</contact_max_correcting_vel>
          <contact_surface_layer>0.001</contact_surface_layer>
        </constraints>
      </ode>
    </physics>

    <!-- Scene lighting -->
    <scene>
      <ambient>0.3 0.3 0.3 1</ambient>
      <background>0.7 0.7 0.7 1</background>
    </scene>
  </world>
</sdf>
```

### URDF Robot Model

Create `urdf/humanoid_complete.urdf`:

```xml
<?xml version="1.0"?>
<robot name="humanoid_complete">
  <!-- Complete humanoid model with all sensors -->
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

  <!-- All other humanoid links and joints would be defined here -->
  <!-- For brevity, this is a simplified version -->

  <!-- Gazebo plugins for all sensors -->
  <gazebo>
    <plugin name="gazebo_ros_control" filename="libgazebo_ros_control.so">
      <parameters>$(find gazebo_test_pkg)/config/humanoid_controllers.yaml</parameters>
    </plugin>
  </gazebo>
</robot>
```

## Best Practices

### 1. Parameter Management
- Use launch arguments for configurable values
- Organize parameters in YAML files when possible
- Provide sensible defaults for all parameters

### 2. Performance Optimization
- Use TimerAction to sequence node startup
- Consider headless mode for batch testing
- Optimize physics parameters for your use case

### 3. Error Handling
- Implement proper cleanup procedures
- Use conditions for optional components
- Include validation steps where appropriate

### 4. Scalability
- Design for multiple robot scenarios
- Use namespaces to avoid conflicts
- Consider resource limitations in large simulations

## Running the Launch Files

### Basic Usage
```bash
# Basic robot in Gazebo
ros2 launch gazebo_test_pkg basic_robot_gazebo_launch.py

# With custom arguments
ros2 launch gazebo_test_pkg basic_robot_gazebo_launch.py robot_name:=my_robot use_rviz:=false

# Headless simulation
ros2 launch gazebo_test_pkg headless_gazebo_launch.py world:=empty
```

## Learning Objectives Achieved

This example demonstrates:
- Basic to advanced Gazebo launch file structures
- Multi-robot configuration and management
- Sensor integration in simulation environments
- Performance optimization techniques
- Best practices for production-ready launch files

**Difficulty**: Advanced