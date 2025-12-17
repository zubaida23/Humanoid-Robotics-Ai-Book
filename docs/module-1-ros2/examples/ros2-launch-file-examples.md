# ROS 2 Launch File Examples

This document provides complete examples of launch files for various humanoid robot scenarios, demonstrating best practices and advanced configurations.

## Basic Launch File

```python
#!/usr/bin/env python3
# File: basic_robot_launch.py
# Description: Basic launch file for a simple robot system
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

from launch import LaunchDescription
from launch_ros.actions import Node


def generate_launch_description():
    """Generate basic robot launch description."""
    return LaunchDescription([
        # Robot state publisher
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            parameters=[
                {'robot_description':
                 '<robot name="basic_robot"><link name="base_link"/></robot>'}
            ],
            output='screen',
        ),

        # Joint state publisher
        Node(
            package='joint_state_publisher',
            executable='joint_state_publisher',
            name='joint_state_publisher',
            output='screen',
        ),
    ])
```

## Parameterized Launch File

```python
#!/usr/bin/env python3
# File: parameterized_robot_launch.py
# Description: Launch file with parameters and arguments
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, TimerAction
from launch.substitutions import LaunchConfiguration
from launch.substitutions import PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare


def generate_launch_description():
    """Generate parameterized robot launch description."""
    # Declare launch arguments
    robot_name_arg = DeclareLaunchArgument(
        'robot_name',
        default_value='humanoid_robot',
        description='Name of the robot'
    )

    use_sim_time_arg = DeclareLaunchArgument(
        'use_sim_time',
        default_value='false',
        description='Use simulation time'
    )

    config_file_arg = DeclareLaunchArgument(
        'config_file',
        default_value=PathJoinSubstitution([
            FindPackageShare('my_robot_pkg'),
            'config',
            'robot_config.yaml'
        ]),
        description='Path to configuration file'
    )

    # Get launch configurations
    robot_name = LaunchConfiguration('robot_name')
    use_sim_time = LaunchConfiguration('use_sim_time')
    config_file = LaunchConfiguration('config_file')

    return LaunchDescription([
        # Launch arguments
        robot_name_arg,
        use_sim_time_arg,
        config_file_arg,

        # Robot state publisher with parameters
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': use_sim_time},
                config_file,
            ],
            output='screen',
        ),

        # Joint state publisher with parameters
        Node(
            package='joint_state_publisher',
            executable='joint_state_publisher',
            name='joint_state_publisher',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': use_sim_time},
            ],
            output='screen',
        ),

        # Robot controller (starts after other nodes)
        TimerAction(
            period=2.0,  # Start 2 seconds after other nodes
            actions=[
                Node(
                    package='my_robot_pkg',
                    executable='humanoid_publisher',
                    name='robot_controller',
                    namespace=robot_name,
                    parameters=[
                        {'use_sim_time': use_sim_time},
                    ],
                    output='screen',
                ),
            ],
        ),
    ])
```

## Conditional Launch File

```python
#!/usr/bin/env python3
# File: conditional_launch.py
# Description: Launch file with conditional nodes
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.conditions import IfCondition, UnlessCondition
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node


def generate_launch_description():
    """Generate conditional launch description."""
    # Declare launch arguments
    enable_gui_arg = DeclareLaunchArgument(
        'enable_gui',
        default_value='false',
        description='Enable GUI nodes'
    )

    enable_debug_arg = DeclareLaunchArgument(
        'enable_debug',
        default_value='false',
        description='Enable debug nodes'
    )

    # Get launch configurations
    enable_gui = LaunchConfiguration('enable_gui')
    enable_debug = LaunchConfiguration('enable_debug')

    return LaunchDescription([
        enable_gui_arg,
        enable_debug_arg,

        # Main robot nodes (always run)
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            output='screen',
        ),

        # GUI node (only if enabled)
        Node(
            package='rviz2',
            executable='rviz2',
            name='rviz2',
            output='screen',
            condition=IfCondition(enable_gui),
        ),

        # Debug nodes (only if enabled)
        Node(
            package='rqt_graph',
            executable='rqt_graph',
            name='rqt_graph',
            output='screen',
            condition=IfCondition(enable_debug),
        ),

        Node(
            package='rqt_plot',
            executable='rqt_plot',
            name='rqt_plot',
            output='screen',
            condition=IfCondition(enable_debug),
        ),
    ])
```

## Complex Humanoid Robot Launch

```python
#!/usr/bin/env python3
# File: humanoid_robot_system_launch.py
# Description: Complete launch file for humanoid robot system
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, RegisterEventHandler
from launch.event_handlers import OnProcessStart, OnProcessExit
from launch.substitutions import LaunchConfiguration
from launch.substitutions import PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare


def generate_launch_description():
    """Generate complete humanoid robot system launch description."""
    # Declare launch arguments
    robot_name_arg = DeclareLaunchArgument(
        'robot_name',
        default_value='humanoid_robot',
        description='Name of the robot'
    )

    use_sim_time_arg = DeclareLaunchArgument(
        'use_sim_time',
        default_value='false',
        description='Use simulation time'
    )

    urdf_path_arg = DeclareLaunchArgument(
        'urdf_path',
        default_value=PathJoinSubstitution([
            FindPackageShare('my_robot_pkg'),
            'urdf',
            'simple_humanoid.urdf'
        ]),
        description='Path to URDF file'
    )

    # Get launch configurations
    robot_name = LaunchConfiguration('robot_name')
    use_sim_time = LaunchConfiguration('use_sim_time')
    urdf_path = LaunchConfiguration('urdf_path')

    return LaunchDescription([
        robot_name_arg,
        use_sim_time_arg,
        urdf_path_arg,

        # Robot state publisher with URDF
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': use_sim_time},
                {'robot_description': open(urdf_path.perform(None)).read() if urdf_path else ''},
            ],
            output='screen',
        ),

        # Joint state publisher
        Node(
            package='joint_state_publisher',
            executable='joint_state_publisher',
            name='joint_state_publisher',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': use_sim_time},
            ],
            output='screen',
        ),

        # Robot controllers
        Node(
            package='my_robot_pkg',
            executable='humanoid_publisher',
            name='robot_controller',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': use_sim_time},
            ],
            output='screen',
        ),

        # Navigation stack
        Node(
            package='nav2_bringup',
            executable='nav2_bringup',
            name='navigation_server',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': use_sim_time},
            ],
            output='screen',
        ),

        # Perception pipeline
        Node(
            package=' perception_pkg',
            executable='perception_node',
            name='perception_pipeline',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': use_sim_time},
            ],
            output='screen',
        ),

        # Safety supervisor
        Node(
            package='my_robot_pkg',
            executable='robot_state_publisher',  # Placeholder for safety node
            name='safety_supervisor',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': use_sim_time},
                {'safety_enabled': True},
            ],
            output='screen',
        ),
    ])
```

## Configuration File Example

Create a configuration file `config/robot_config.yaml`:

```yaml
/**:
  ros__parameters:
    use_sim_time: false
    robot_name: "humanoid_robot"
    control_frequency: 100.0
    safety_limits:
      max_velocity: 1.0
      max_acceleration: 2.0
      collision_threshold: 0.5

humanoid_publisher:
  ros__parameters:
    publish_rate: 50.0
    joint_limits:
      min_position: -3.14
      max_position: 3.14
    status_update_rate: 10.0

robot_state_publisher:
  ros__parameters:
    publish_frequency: 50.0
    use_tf_static: true
    ignore_timestamp: false
```

## Launch File Best Practices

### 1. Organization and Structure
- Group related nodes together with comments
- Use consistent naming conventions
- Separate configuration from launch logic
- Include proper error handling

### 2. Parameter Management
- Use launch arguments for configurable values
- Organize parameters in YAML files when possible
- Validate parameter values where appropriate
- Provide sensible defaults

### 3. Node Dependencies
- Use TimerAction for nodes that depend on others
- Consider node startup order
- Handle node failures gracefully
- Implement proper cleanup procedures

### 4. Conditional Execution
- Use IfCondition and UnlessCondition for optional nodes
- Provide clear argument descriptions
- Consider mutual exclusivity of conditions
- Document conditional behavior

## Running Launch Files

### Basic Usage
```bash
# Run basic launch
ros2 launch my_robot_pkg basic_robot_launch.py

# Run with arguments
ros2 launch my_robot_pkg parameterized_robot_launch.py robot_name:=my_robot use_sim_time:=true

# Run with GUI
ros2 launch my_robot_pkg conditional_launch.py enable_gui:=true enable_debug:=true
```

## Advanced Launch Concepts

### Event Handling
```python
#!/usr/bin/env python3
# File: event_handling_launch.py
# Description: Launch file with event handling
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

from launch import LaunchDescription
from launch.actions import LogInfo, RegisterEventHandler
from launch.event_handlers import OnProcessStart, OnProcessExit
from launch_ros.actions import Node


def generate_launch_description():
    """Generate launch description with event handling."""
    # Define a node
    my_node = Node(
        package='my_robot_pkg',
        executable='humanoid_publisher',
        name='event_test_node',
        output='screen',
    )

    return LaunchDescription([
        # Register event handlers
        RegisterEventHandler(
            OnProcessStart(
                target_action=my_node,
                on_start=[
                    LogInfo(msg="Node has started successfully"),
                ],
            )
        ),

        RegisterEventHandler(
            OnProcessExit(
                target_action=my_node,
                on_exit=[
                    LogInfo(msg="Node has exited"),
                ],
            )
        ),

        # Add the node
        my_node,
    ])
```

## Learning Objectives Achieved

This example demonstrates:
- Basic to advanced launch file structures
- Parameter management and configuration
- Conditional node execution
- Event handling and node dependencies
- Best practices for organizing complex robot systems

**Difficulty**: Advanced