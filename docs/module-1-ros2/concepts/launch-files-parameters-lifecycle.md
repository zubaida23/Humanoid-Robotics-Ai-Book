# Launch Files, Parameters, and Lifecycle Management

## Introduction

In ROS 2, launch files, parameters, and lifecycle management are crucial for creating robust, maintainable, and production-ready humanoid robot systems. These tools allow you to orchestrate complex multi-node systems, configure behavior at runtime, and manage the state of your robot components throughout their operational lifecycle.

## Launch Files: Orchestrating Complex Systems

### What Are Launch Files?

Launch files in ROS 2 allow you to start multiple nodes with a single command, configure their parameters, set up remappings, and define complex startup procedures. For humanoid robots with dozens of interconnected nodes, launch files are essential for system management.

### Launch File Structure

Launch files are written in Python using the `launch` library:

```python
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node

def generate_launch_description():
    # Define launch arguments
    use_sim_time = LaunchConfiguration('use_sim_time', default='false')

    # Create node definitions
    humanoid_controller = Node(
        package='humanoid_robot_control',
        executable='humanoid_controller',
        name='humanoid_controller',
        parameters=[
            {'use_sim_time': use_sim_time},
            {'control_frequency': 100},
            {'max_velocity': 1.0}
        ],
        remappings=[
            ('/joint_states', '/sim/joint_states')
        ]
    )

    # Return launch description
    return LaunchDescription([
        DeclareLaunchArgument(
            'use_sim_time',
            default_value='false',
            description='Use simulation time if true'
        ),
        humanoid_controller,
    ])
```

### Humanoid Robot Launch Examples

#### Basic Humanoid Launch

```python
# humanoid_bringup.launch.py
from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription, TimerAction
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import PathJoinSubstitution
from launch_ros.actions import Node
from ament_index_python.packages import get_package_share_directory

def generate_launch_description():
    pkg_share = get_package_share_directory('humanoid_robot_bringup')

    # Sensor nodes
    imu_node = Node(
        package='imu_driver',
        executable='imu_driver_node',
        name='imu_driver',
        parameters=[
            {'frame_id': 'imu_link'},
            {'linear_acceleration_variance': 0.01}
        ]
    )

    camera_node = Node(
        package='camera_driver',
        executable='camera_node',
        name='camera_driver',
        parameters=[
            {'camera_name': 'head_camera'},
            {'image_width': 640},
            {'image_height': 480}
        ]
    )

    # Control nodes
    joint_state_publisher = Node(
        package='joint_state_publisher',
        executable='joint_state_publisher',
        name='joint_state_publisher',
        parameters=[
            {'rate': 50}
        ]
    )

    robot_state_publisher = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        name='robot_state_publisher',
        parameters=[
            {'publish_frequency': 50.0}
        ]
    )

    # Main controller
    main_controller = Node(
        package='humanoid_controller',
        executable='main_controller',
        name='main_controller',
        parameters=[
            PathJoinSubstitution([pkg_share, 'config', 'main_controller.yaml'])
        ]
    )

    return LaunchDescription([
        imu_node,
        camera_node,
        joint_state_publisher,
        robot_state_publisher,
        main_controller,
    ])
```

#### Complex Launch with Conditions

```python
# humanoid_with_perception.launch.py
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, ConditionalAction
from launch.conditions import IfCondition, UnlessCondition
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node

def generate_launch_description():
    # Launch arguments
    use_perception = LaunchConfiguration('use_perception', default='true')
    use_simulation = LaunchConfiguration('use_simulation', default='false')
    robot_model = LaunchConfiguration('robot_model', default='generic_humanoid')

    # Perception nodes (only if enabled)
    perception_nodes = [
        ConditionalAction(
            action=Node(
                package='humanoid_perception',
                executable='object_detector',
                name='object_detector',
                parameters=[
                    {'model_path': 'yolov8n.pt'},
                    {'confidence_threshold': 0.5}
                ]
            ),
            condition=IfCondition(use_perception)
        ),
        ConditionalAction(
            action=Node(
                package='humanoid_perception',
                executable='face_detector',
                name='face_detector',
                parameters=[
                    {'min_face_size': 50},
                    {'detection_threshold': 0.7}
                ]
            ),
            condition=IfCondition(use_perception)
        )
    ]

    # Simulation vs real robot nodes
    real_robot_nodes = [
        ConditionalAction(
            action=Node(
                package='real_robot_drivers',
                executable='motor_controller',
                name='motor_controller'
            ),
            condition=UnlessCondition(use_simulation)
        )
    ]

    sim_nodes = [
        ConditionalAction(
            action=Node(
                package='gazebo_ros',
                executable='spawn_entity.py',
                arguments=['-entity', robot_model, '-x', '0', '-y', '0', '-z', '1']
            ),
            condition=IfCondition(use_simulation)
        )
    ]

    return LaunchDescription([
        DeclareLaunchArgument(
            'use_perception',
            default_value='true',
            description='Enable perception nodes'
        ),
        DeclareLaunchArgument(
            'use_simulation',
            default_value='false',
            description='Use simulation environment'
        ),
        DeclareLaunchArgument(
            'robot_model',
            default_value='generic_humanoid',
            description='Robot model to load'
        ),
        *perception_nodes,
        *real_robot_nodes,
        *sim_nodes
    ])
```

### Advanced Launch Features

#### Launch Substitutions

```python
from launch.substitutions import TextSubstitution, PathJoinSubstitution
from launch.actions import SetEnvironmentVariable

def generate_launch_description():
    # Environment setup
    env_vars = [
        SetEnvironmentVariable(
            name='RCUTILS_LOGGING_USE_STDOUT',
            value='1'
        ),
        SetEnvironmentVariable(
            name='RCUTILS_COLORIZED_OUTPUT',
            value='1'
        )
    ]

    # Node with path substitution
    data_processor = Node(
        package='data_processing',
        executable='data_processor',
        name='data_processor',
        parameters=[
            PathJoinSubstitution([
                get_package_share_directory('humanoid_robot_config'),
                'data',
                LaunchConfiguration('dataset_name')
            ])
        ]
    )

    return LaunchDescription([
        *env_vars,
        DeclareLaunchArgument(
            'dataset_name',
            default_value='default_dataset',
            description='Dataset to use for processing'
        ),
        data_processor
    ])
```

## Parameters: Runtime Configuration

### Parameter Basics

Parameters in ROS 2 allow you to configure node behavior at runtime without recompilation. This is crucial for humanoid robots that need different configurations for different environments or operational modes.

### Parameter Declaration and Usage

```python
import rclpy
from rclpy.node import Node

class ConfigurableHumanoidController(Node):
    def __init__(self):
        super().__init__('configurable_humanoid_controller')

        # Declare parameters with default values
        self.declare_parameter('control_mode', 'position')
        self.declare_parameter('max_velocity', 0.5)
        self.declare_parameter('safety_margin', 0.1)
        self.declare_parameter('balance_threshold', 0.05)
        self.declare_parameter('gait_type', 'walk')

        # Get parameter values
        self.control_mode = self.get_parameter('control_mode').value
        self.max_velocity = self.get_parameter('max_velocity').value
        self.safety_margin = self.get_parameter('safety_margin').value
        self.balance_threshold = self.get_parameter('balance_threshold').value
        self.gait_type = self.get_parameter('gait_type').value

        # Set up parameter callback for dynamic reconfiguration
        self.add_on_set_parameters_callback(self.parameter_callback)

        self.get_logger().info(f'Initialized with control mode: {self.control_mode}')

    def parameter_callback(self, params):
        """Handle parameter changes"""
        for param in params:
            if param.name == 'control_mode':
                self.control_mode = param.value
                self.get_logger().info(f'Control mode changed to: {self.control_mode}')
            elif param.name == 'max_velocity':
                self.max_velocity = param.value
                self.get_logger().info(f'Max velocity set to: {self.max_velocity}')
            elif param.name == 'safety_margin':
                self.safety_margin = param.value
                self.get_logger().info(f'Safety margin set to: {self.safety_margin}')

        return SetParametersResult(successful=True)
```

### Parameter Files

Parameters can be stored in YAML files for easy management:

```yaml
# config/humanoid_controller.yaml
humanoid_controller:
  ros__parameters:
    control_mode: "position"
    max_velocity: 0.5
    safety_margin: 0.1
    balance_threshold: 0.05
    gait_type: "walk"
    joint_limits:
      left_hip_min: -1.57
      left_hip_max: 1.57
      right_knee_min: 0.0
      right_knee_max: 2.0
    pid_gains:
      position:
        kp: 10.0
        ki: 0.1
        kd: 0.5
      velocity:
        kp: 5.0
        ki: 0.05
        kd: 0.2
```

### Loading Parameters in Launch Files

```python
def generate_launch_description():
    pkg_share = get_package_share_directory('humanoid_robot_config')

    controller_node = Node(
        package='humanoid_controller',
        executable='humanoid_controller',
        name='humanoid_controller',
        parameters=[
            PathJoinSubstitution([pkg_share, 'config', 'humanoid_controller.yaml']),
            {'use_sim_time': LaunchConfiguration('use_sim_time')},
            {'robot_name': LaunchConfiguration('robot_name')}
        ]
    )

    return LaunchDescription([
        DeclareLaunchArgument('use_sim_time', default_value='false'),
        DeclareLaunchArgument('robot_name', default_value='humanoid_robot'),
        controller_node
    ])
```

## Lifecycle Management

### Introduction to Lifecycle Nodes

Lifecycle nodes provide explicit state management for complex humanoid robot components that require initialization, configuration, and graceful shutdown. This is essential for safety-critical systems like humanoid robots.

### Lifecycle Node States

Lifecycle nodes can exist in the following states:
- **Unconfigured** (Primary State): Node created but not configured
- **Inactive** (Secondary State): Configured but not active
- **Active** (Secondary State): Running and operational
- **Finalized** (Primary State): Shut down and cleaned up

### Lifecycle Node Implementation

```python
from rclpy.lifecycle import LifecycleNode, LifecycleState
from rclpy.lifecycle import TransitionCallbackReturn
from rclpy.qos import QoSProfile

class HumanoidLifecycleController(LifecycleNode):
    def __init__(self):
        super().__init__('humanoid_lifecycle_controller')
        self.get_logger().info('Lifecycle controller created, waiting for configuration')

    def on_configure(self, state):
        """Called when transitioning from unconfigured to inactive"""
        self.get_logger().info('Configuring humanoid controller')

        # Create publishers, subscribers, services, etc.
        self.status_publisher = self.create_publisher(
            String,
            'robot_status',
            QoSProfile(depth=10)
        )

        self.command_subscriber = self.create_subscription(
            String,
            'robot_commands',
            self.command_callback,
            QoSProfile(depth=10)
        )

        # Load configuration
        self.load_robot_config()

        # Validate configuration
        if self.validate_config():
            self.get_logger().info('Configuration successful')
            return TransitionCallbackReturn.SUCCESS
        else:
            self.get_logger().error('Configuration failed')
            return TransitionCallbackReturn.FAILURE

    def on_activate(self, state):
        """Called when transitioning from inactive to active"""
        self.get_logger().info('Activating humanoid controller')

        # Activate all entities
        self.status_publisher.on_activate()

        # Initialize robot systems
        self.initialize_robot_systems()

        self.get_logger().info('Humanoid controller activated')
        return TransitionCallbackReturn.SUCCESS

    def on_deactivate(self, state):
        """Called when transitioning from active to inactive"""
        self.get_logger().info('Deactivating humanoid controller')

        # Deactivate all entities
        self.status_publisher.on_deactivate()

        # Stop robot motion safely
        self.stop_robot_motion()

        self.get_logger().info('Humanoid controller deactivated')
        return TransitionCallbackReturn.SUCCESS

    def on_cleanup(self, state):
        """Called when transitioning from inactive to unconfigured"""
        self.get_logger().info('Cleaning up humanoid controller')

        # Destroy publishers, subscribers, etc.
        self.destroy_publisher(self.status_publisher)
        self.destroy_subscription(self.command_subscriber)

        self.get_logger().info('Humanoid controller cleaned up')
        return TransitionCallbackReturn.SUCCESS

    def on_shutdown(self, state):
        """Called when shutting down"""
        self.get_logger().info('Shutting down humanoid controller')

        # Perform final cleanup
        self.emergency_stop()

        return TransitionCallbackReturn.SUCCESS

    def on_error(self, state):
        """Called when error occurs"""
        self.get_logger().error('Error occurred in humanoid controller')

        # Emergency procedures
        self.emergency_stop()

        return TransitionCallbackReturn.SUCCESS

    def command_callback(self, msg):
        """Handle robot commands"""
        if self.get_current_state().label == 'active':
            self.process_command(msg.data)
        else:
            self.get_logger().warn('Received command but controller is not active')

    def load_robot_config(self):
        """Load robot configuration"""
        # Load joint limits, PID gains, etc.
        pass

    def validate_config(self):
        """Validate loaded configuration"""
        # Check if all required parameters are valid
        return True

    def initialize_robot_systems(self):
        """Initialize robot systems"""
        # Initialize motors, sensors, etc.
        pass

    def stop_robot_motion(self):
        """Safely stop robot motion"""
        # Send zero velocity commands to all joints
        pass

    def emergency_stop(self):
        """Emergency stop procedure"""
        # Immediately stop all robot motion
        pass
```

### Using Lifecycle Nodes in Launch Files

```python
from launch import LaunchDescription
from launch_ros.actions import LifecycleNode
from launch.actions import EmitEvent
from launch.events import Shutdown

def generate_launch_description():
    # Launch lifecycle node
    lifecycle_controller = LifecycleNode(
        package='humanoid_controller',
        executable='humanoid_lifecycle_controller',
        name='humanoid_controller',
        parameters=[
            {'robot_name': 'humanoid_robot'}
        ],
        remappings=[
            ('/robot_status', '/humanoid_robot/status')
        ]
    )

    # Additional nodes
    lifecycle_manager = Node(
        package='lifecycle',
        executable='lifecycle_service_client',
        name='lifecycle_manager',
        parameters=[
            {'node_names': ['humanoid_controller']}
        ]
    )

    return LaunchDescription([
        lifecycle_controller,
        lifecycle_manager,
    ])
```

### Lifecycle Management Commands

You can manage lifecycle nodes using command-line tools:

```bash
# Configure the node
ros2 lifecycle set /humanoid_controller configure

# Activate the node
ros2 lifecycle set /humanoid_controller activate

# Deactivate the node
ros2 lifecycle set /humanoid_controller deactivate

# Cleanup the node
ros2 lifecycle set /humanoid_controller cleanup

# Get current state
ros2 lifecycle get /humanoid_controller
```

## Best Practices for Humanoid Robotics

### Launch File Best Practices

1. **Modular Design**: Break complex launch files into smaller, reusable components
2. **Parameter Validation**: Validate parameters before starting nodes
3. **Error Handling**: Include error handling for failed node startups
4. **Documentation**: Document launch arguments and their purposes

### Parameter Best Practices

1. **Default Values**: Always provide sensible default values
2. **Validation**: Validate parameter values within nodes
3. **Documentation**: Document what each parameter does
4. **Grouping**: Group related parameters logically
5. **Dynamic Reconfiguration**: Support runtime parameter changes where appropriate

### Lifecycle Best Practices

1. **Safety First**: Ensure safe transitions between states
2. **Graceful Degradation**: Handle failures gracefully
3. **State Consistency**: Maintain consistent state across transitions
4. **Resource Management**: Properly manage resources during lifecycle transitions

## Integration Example: Complete Humanoid System

Here's how all these concepts work together in a complete humanoid system:

```python
# Complete launch file example
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, RegisterEventHandler
from launch.event_handlers import OnProcessStart, OnProcessExit
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node, LifecycleNode
from launch_ros.events.lifecycle import ChangeState
from lifecycle_msgs.msg import Transition

def generate_launch_description():
    # Launch arguments
    use_sim_time = LaunchConfiguration('use_sim_time', default='false')
    robot_name = LaunchConfiguration('robot_name', default='humanoid_robot')

    # Sensor nodes
    imu_node = Node(
        package='imu_driver',
        executable='imu_driver_node',
        name='imu_driver',
        parameters=[
            {'use_sim_time': use_sim_time},
            {'frame_id': [robot_name, '/imu_link']}
        ]
    )

    # Lifecycle controller node
    controller_node = LifecycleNode(
        package='humanoid_controller',
        executable='humanoid_lifecycle_controller',
        name='humanoid_controller',
        parameters=[
            {'use_sim_time': use_sim_time},
            {'robot_name': robot_name}
        ]
    )

    # Lifecycle manager
    lifecycle_manager = Node(
        package='lifecycle',
        executable='lifecycle_manager',
        name='lifecycle_manager',
        parameters=[
            {'use_sim_time': use_sim_time},
            {'node_names': ['humanoid_controller']},
            {'autostart_nodes': True}
        ]
    )

    return LaunchDescription([
        DeclareLaunchArgument('use_sim_time', default_value='false'),
        DeclareLaunchArgument('robot_name', default_value='humanoid_robot'),
        imu_node,
        controller_node,
        lifecycle_manager,
    ])
```

Launch files, parameters, and lifecycle management provide the foundation for creating robust, maintainable humanoid robot systems. These tools enable complex multi-node orchestration while maintaining safety and reliability, which are crucial for humanoid robots operating in human environments.