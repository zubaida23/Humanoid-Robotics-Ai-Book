# Tutorial: Working with Launch Files

This tutorial explores ROS 2 launch files, which provide a powerful way to orchestrate multiple nodes and manage system configurations for humanoid robot applications.

## Prerequisites

Before starting this tutorial, ensure you have:
- Completed previous ROS 2 tutorials
- Understanding of nodes, topics, services, and actions
- Your ROS 2 workspace with the my_robot_pkg package

## Learning Objectives

By the end of this tutorial, you will be able to:
- Create launch files to start multiple nodes simultaneously
- Configure node parameters through launch files
- Use launch arguments for flexible configurations
- Implement complex launch scenarios for humanoid robot systems

## Understanding Launch Files

Launch files in ROS 2 are Python scripts that define how to start and configure multiple nodes. They're essential for humanoid robot systems where multiple components need to work together.

### 1. Basic Launch File Structure

Create a launch directory in your package:
```bash
mkdir -p ~/ros2_ws/src/my_robot_pkg/launch
```

Create a basic launch file `~/ros2_ws/src/my_robot_pkg/launch/basic_launch.py`:

```python
#!/usr/bin/env python3
# File: basic_launch.py
# Description: Basic launch file example
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

from launch import LaunchDescription
from launch_ros.actions import Node


def generate_launch_description():
    """Generate the launch description for basic nodes."""
    return LaunchDescription([
        # Publisher node
        Node(
            package='my_robot_pkg',
            executable='talker',
            name='basic_publisher',
            output='screen',
        ),

        # Subscriber node
        Node(
            package='my_robot_pkg',
            executable='listener',
            name='basic_subscriber',
            output='screen',
        ),
    ])
```

### 2. Launch File with Parameters

Create a launch file with parameters `~/ros2_ws/src/my_robot_pkg/launch/parameterized_launch.py`:

```python
#!/usr/bin/env python3
# File: parameterized_launch.py
# Description: Launch file with parameters
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

from launch import LaunchDescription
from launch_ros.actions import Node


def generate_launch_description():
    """Generate the launch description with parameters."""
    return LaunchDescription([
        # Publisher with custom parameters
        Node(
            package='my_robot_pkg',
            executable='talker',
            name='parameterized_publisher',
            parameters=[
                {'publish_rate': 2.0},  # Custom parameter example
            ],
            output='screen',
        ),

        # Subscriber with custom parameters
        Node(
            package='my_robot_pkg',
            executable='listener',
            name='parameterized_subscriber',
            parameters=[
                {'subscribe_rate': 1.0},  # Custom parameter example
            ],
            output='screen',
        ),
    ])
```

### 3. Launch File with Arguments

Create a launch file that accepts arguments `~/ros2_ws/src/my_robot_pkg/launch/argument_launch.py`:

```python
#!/usr/bin/env python3
# File: argument_launch.py
# Description: Launch file with arguments
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node


def generate_launch_description():
    """Generate the launch description with arguments."""
    # Declare launch arguments
    publish_rate_arg = DeclareLaunchArgument(
        'publish_rate',
        default_value='1.0',
        description='Publish rate for the talker node'
    )

    node_namespace_arg = DeclareLaunchArgument(
        'node_namespace',
        default_value='robot1',
        description='Namespace for the nodes'
    )

    # Get launch configurations
    publish_rate = LaunchConfiguration('publish_rate')
    node_namespace = LaunchConfiguration('node_namespace')

    return LaunchDescription([
        # Launch arguments
        publish_rate_arg,
        node_namespace_arg,

        # Publisher with arguments
        Node(
            package='my_robot_pkg',
            executable='talker',
            name='argument_publisher',
            namespace=node_namespace,
            parameters=[
                {'publish_rate': publish_rate},
            ],
            output='screen',
        ),
    ])
```

## Complex Launch Scenarios for Humanoid Robots

### 1. Humanoid Robot Simulation Launch

Create a comprehensive launch file `~/ros2_ws/src/my_robot_pkg/launch/humanoid_robot_launch.py`:

```python
#!/usr/bin/env python3
# File: humanoid_robot_launch.py
# Description: Launch file for humanoid robot system
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, TimerAction
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node


def generate_launch_description():
    """Generate the launch description for a humanoid robot system."""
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

    # Get launch configurations
    robot_name = LaunchConfiguration('robot_name')
    use_sim_time = LaunchConfiguration('use_sim_time')

    return LaunchDescription([
        # Launch arguments
        robot_name_arg,
        use_sim_time_arg,

        # Robot state publisher (simulates joint states)
        Node(
            package='my_robot_pkg',
            executable='multi_publisher',
            name='robot_state_publisher',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': use_sim_time},
            ],
            output='screen',
        ),

        # Sensor data publisher
        Node(
            package='my_robot_pkg',
            executable='qos_publisher',
            name='sensor_publisher',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': use_sim_time},
            ],
            output='screen',
        ),

        # Robot controller
        Node(
            package='my_robot_pkg',
            executable='relay_node',
            name='robot_controller',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': use_sim_time},
            ],
            output='screen',
        ),

        # Navigation system
        TimerAction(
            period=2.0,  # Start 2 seconds after other nodes
            actions=[
                Node(
                    package='my_robot_pkg',
                    executable='navigation_server',
                    name='navigation_server',
                    namespace=robot_name,
                    parameters=[
                        {'use_sim_time': use_sim_time},
                    ],
                    output='screen',
                ),
            ],
        ),

        # Robot control service
        Node(
            package='my_robot_pkg',
            executable='robot_control_server',
            name='robot_control_server',
            namespace=robot_name,
            parameters=[
                {'use_sim_time': use_sim_time},
            ],
            output='screen',
        ),
    ])
```

### 2. Emergency Stop System Launch

Create a safety-focused launch file `~/ros2_ws/src/my_robot_pkg/launch/emergency_stop_launch.py`:

```python
#!/usr/bin/env python3
# File: emergency_stop_launch.py
# Description: Launch file for emergency stop system
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

from launch import LaunchDescription
from launch.actions import RegisterEventHandler
from launch.event_handlers import OnProcessStart, OnProcessExit
from launch_ros.actions import Node


def generate_launch_description():
    """Generate the launch description for emergency stop system."""
    return LaunchDescription([
        # Emergency stop monitor
        Node(
            package='my_robot_pkg',
            executable='multi_subscriber',
            name='emergency_stop_monitor',
            parameters=[
                {'safety_enabled': True},
            ],
            output='screen',
        ),

        # Safety supervisor (starts after monitor)
        Node(
            package='my_robot_pkg',
            executable='qos_subscriber',
            name='safety_supervisor',
            output='screen',
        ),
    ])
```

## Launch File Best Practices

### 1. Organizing Launch Files

Create a launch file for testing services `~/ros2_ws/src/my_robot_pkg/launch/service_test_launch.py`:

```python
#!/usr/bin/env python3
# File: service_test_launch.py
# Description: Launch file for testing services
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

from launch import LaunchDescription
from launch.actions import OpaqueFunction
from launch_ros.actions import Node


def launch_setup(context, *args, **kwargs):
    """Function to set up the service test launch."""
    # Service server
    service_server = Node(
        package='my_robot_pkg',
        executable='robot_control_server',
        name='test_robot_control_server',
        output='screen',
    )

    # Example client that could be run separately
    # Note: In practice, you'd run this manually for testing
    print("Service server started. Test with:")
    print("ros2 run my_robot_pkg robot_control_client move_to 1.0 2.0 3.0")

    return [service_server]


def generate_launch_description():
    """Generate the launch description for service testing."""
    return LaunchDescription([
        OpaqueFunction(function=launch_setup),
    ])
```

## Running Launch Files

### 1. Basic Launch
```bash
cd ~/ros2_ws
source install/setup.bash
ros2 launch my_robot_pkg basic_launch.py
```

### 2. Launch with Arguments
```bash
ros2 launch my_robot_pkg argument_launch.py publish_rate:=2.0 node_namespace:=test_robot
```

### 3. Launch with Parameters File
Create a parameter file `~/ros2_ws/src/my_robot_pkg/config/robot_params.yaml`:
```yaml
/**:
  ros__parameters:
    publish_rate: 1.0
    use_sim_time: false
    robot_name: "humanoid_robot"
```

Then use it in a launch file:
```python
#!/usr/bin/env python3
# File: param_file_launch.py
# Description: Launch file using parameter file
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
    """Generate the launch description using parameter file."""
    # Declare launch argument for config file
    config_arg = DeclareLaunchArgument(
        'config',
        default_value=PathJoinSubstitution([
            FindPackageShare('my_robot_pkg'),
            'config',
            'robot_params.yaml'
        ]),
        description='Path to parameter file'
    )

    config_path = LaunchConfiguration('config')

    return LaunchDescription([
        config_arg,

        Node(
            package='my_robot_pkg',
            executable='talker',
            name='param_file_publisher',
            parameters=[config_path],
            output='screen',
        ),
    ])
```

## Advanced Launch Concepts

### 1. Conditional Launch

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
from launch.conditions import IfCondition
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node


def generate_launch_description():
    """Generate the launch description with conditional nodes."""
    # Declare launch arguments
    enable_debug_arg = DeclareLaunchArgument(
        'enable_debug',
        default_value='false',
        description='Enable debug nodes'
    )

    debug_enabled = LaunchConfiguration('enable_debug')

    return LaunchDescription([
        enable_debug_arg,

        # Main nodes (always run)
        Node(
            package='my_robot_pkg',
            executable='talker',
            name='main_publisher',
            output='screen',
        ),

        # Debug nodes (only run if enabled)
        Node(
            package='my_robot_pkg',
            executable='listener',
            name='debug_subscriber',
            output='screen',
            condition=IfCondition(debug_enabled),
        ),
    ])
```

## Building and Testing Launch Files

### 1. Ensure Launch Files are in Package Data
Update your `setup.py` to include launch files:

```python
import os
from glob import glob
from setuptools import setup
from setuptools import find_packages

package_name = 'my_robot_pkg'

setup(
    name=package_name,
    version='0.0.0',
    packages=find_packages(exclude=['test']),
    data_files=[
        ('share/ament_index/resource_index/packages',
            ['resource/' + package_name]),
        ('share/' + package_name, ['package.xml']),
        # Include all launch files
        (os.path.join('share', package_name, 'launch'), glob('launch/*launch.py')),
        # Include config files
        (os.path.join('share', package_name, 'config'), glob('config/*.yaml')),
    ],
    install_requires=['setuptools'],
    zip_safe=True,
    maintainer='Your Name',
    maintainer_email='your.email@example.com',
    description='A simple ROS 2 package for humanoid robot tutorials',
    license='Apache License 2.0',
    tests_require=['pytest'],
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
        ],
    },
)
```

### 2. Build the Package
```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_pkg --symlink-install
source install/setup.bash
```

### 3. Test Launch Files
```bash
# Test basic launch
ros2 launch my_robot_pkg basic_launch.py

# Test with arguments
ros2 launch my_robot_pkg argument_launch.py publish_rate:=0.5

# Test humanoid robot system
ros2 launch my_robot_pkg humanoid_robot_launch.py robot_name:=my_humanoid
```

## Understanding the Nervous System Analogy

Launch files in ROS 2 are like the central pattern generators in the nervous system - they coordinate the activation of multiple components to achieve complex behaviors. Just as the brainstem coordinates breathing, walking, and other rhythmic activities, launch files coordinate the startup and configuration of robot systems.

## Troubleshooting

### Common Issues

1. **Launch file not found**: Ensure launch files are in the correct directory and included in package data
2. **Node not starting**: Check that executables are properly defined in setup.py
3. **Parameter errors**: Verify parameter syntax and file paths
4. **Namespace conflicts**: Use unique names or proper namespaces

## Next Steps

Now that you've mastered launch files, proceed to the next tutorial: "Building a Simple Humanoid Robot Model" to learn about URDF and robot description.

## Learning Objectives Achieved

After completing this tutorial, you should be able to:
- Create launch files to orchestrate multiple nodes
- Configure nodes with parameters through launch files
- Use launch arguments for flexible configurations
- Design complex launch scenarios for humanoid robot systems
- Implement safety and emergency procedures in launch files

**Difficulty**: Intermediate
**Estimated Time**: 60-75 minutes