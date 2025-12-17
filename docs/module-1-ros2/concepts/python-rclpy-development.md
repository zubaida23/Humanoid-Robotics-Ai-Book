# Python-based ROS 2 Development using rclpy

## Introduction to rclpy

**rclpy** is the Python client library for ROS 2, providing a Python API to interact with the ROS 2 middleware. It allows Python developers to create ROS 2 nodes, publish and subscribe to topics, provide and call services, and work with actions. For humanoid robotics applications, Python offers rapid prototyping capabilities, extensive scientific computing libraries, and strong integration with AI/ML frameworks.

## Setting Up rclpy Development

### Installation

rclpy is typically installed as part of a ROS 2 distribution. For Python-based development:

```bash
# Install ROS 2 Python packages
sudo apt install python3-rosdep python3-rosinstall python3-rosinstall-generator

# Source ROS 2 environment
source /opt/ros/humble/setup.bash
```

### Basic Node Structure

Every ROS 2 Python node follows a standard structure:

```python
import rclpy
from rclpy.node import Node

class MyRobotNode(Node):
    def __init__(self):
        super().__init__('node_name')
        # Initialize publishers, subscribers, services, etc.

def main(args=None):
    rclpy.init(args=args)
    node = MyRobotNode()
    rclpy.spin(node)
    node.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Core rclpy Concepts

### Node Creation and Management

The `Node` class is the fundamental building block for ROS 2 applications in Python:

```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import String

class HumanoidController(Node):
    def __init__(self):
        # Call parent constructor with node name
        super().__init__('humanoid_controller')

        # Create a publisher
        self.publisher = self.create_publisher(
            String,
            'robot_status',
            10  # QoS history depth
        )

        # Create a subscriber
        self.subscription = self.create_subscription(
            String,
            'user_commands',
            self.command_callback,
            10
        )

        # Create a timer for periodic tasks
        self.timer = self.create_timer(0.5, self.status_publisher)

        # Initialize internal state
        self.robot_state = 'idle'
        self.get_logger().info('Humanoid Controller initialized')

    def command_callback(self, msg):
        """Handle incoming commands"""
        command = msg.data
        self.get_logger().info(f'Received command: {command}')

        if command == 'stand':
            self.robot_state = 'standing'
        elif command == 'sit':
            self.robot_state = 'sitting'
        elif command == 'wave':
            self.execute_wave_behavior()

        # Publish updated status
        self.publish_status()

    def status_publisher(self):
        """Periodically publish robot status"""
        msg = String()
        msg.data = f'Robot state: {self.robot_state}'
        self.publisher.publish(msg)

    def publish_status(self):
        """Publish current robot status"""
        msg = String()
        msg.data = f'Current state: {self.robot_state}'
        self.publisher.publish(msg)
```

### Publishers and Subscribers

#### Creating Publishers

```python
from sensor_msgs.msg import JointState
from geometry_msgs.msg import Twist

class JointController(Node):
    def __init__(self):
        super().__init__('joint_controller')

        # Publisher for joint commands
        self.joint_pub = self.create_publisher(
            JointState,
            '/joint_commands',
            10
        )

        # Publisher for base velocity
        self.cmd_vel_pub = self.create_publisher(
            Twist,
            '/cmd_vel',
            10
        )

    def send_joint_commands(self, joint_names, positions):
        """Send joint position commands"""
        msg = JointState()
        msg.name = joint_names
        msg.position = positions
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.header.frame_id = 'base_link'

        self.joint_pub.publish(msg)
```

#### Creating Subscribers

```python
from sensor_msgs.msg import JointState, Imu
import numpy as np

class BalanceController(Node):
    def __init__(self):
        super().__init__('balance_controller')

        # Subscribe to joint states
        self.joint_sub = self.create_subscription(
            JointState,
            '/joint_states',
            self.joint_state_callback,
            10
        )

        # Subscribe to IMU data for balance
        self.imu_sub = self.create_subscription(
            Imu,
            '/imu/data',
            self.imu_callback,
            10
        )

        # Internal state
        self.current_joints = {}
        self.imu_orientation = None

    def joint_state_callback(self, msg):
        """Process joint state updates"""
        for i, name in enumerate(msg.name):
            if i < len(msg.position):
                self.current_joints[name] = msg.position[i]

        # Implement balance control logic
        self.update_balance_control()

    def imu_callback(self, msg):
        """Process IMU orientation data"""
        self.imu_orientation = [
            msg.orientation.x,
            msg.orientation.y,
            msg.orientation.z,
            msg.orientation.w
        ]

        self.check_balance_stability()
```

### Services and Clients

#### Creating Services

```python
from rclpy.node import Node
from rclpy.qos import QoSProfile
from your_robot_msgs.srv import ExecuteBehavior

class BehaviorManager(Node):
    def __init__(self):
        super().__init__('behavior_manager')

        # Create service server
        self.srv = self.create_service(
            ExecuteBehavior,
            'execute_behavior',
            self.execute_behavior_callback
        )

    def execute_behavior_callback(self, request, response):
        """Handle behavior execution requests"""
        behavior_name = request.behavior_name
        self.get_logger().info(f'Executing behavior: {behavior_name}')

        try:
            success = self.execute_behavior(behavior_name)
            response.success = success
            response.message = f'Behavior {behavior_name} execution completed'
        except Exception as e:
            response.success = False
            response.message = f'Error executing behavior: {str(e)}'

        return response

    def execute_behavior(self, behavior_name):
        """Execute the specified behavior"""
        if behavior_name == 'wave':
            return self.wave_behavior()
        elif behavior_name == 'greet':
            return self.greet_behavior()
        else:
            self.get_logger().warn(f'Unknown behavior: {behavior_name}')
            return False
```

#### Creating Service Clients

```python
from rclpy.qos import QoSProfile
from your_robot_msgs.srv import ExecuteBehavior

class BehaviorClient(Node):
    def __init__(self):
        super().__init__('behavior_client')

        # Create service client
        self.cli = self.create_client(
            ExecuteBehavior,
            'execute_behavior'
        )

        # Wait for service to be available
        while not self.cli.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Service not available, waiting again...')

    def send_behavior_request(self, behavior_name):
        """Send behavior execution request"""
        request = ExecuteBehavior.Request()
        request.behavior_name = behavior_name

        # Make asynchronous call
        self.future = self.cli.call_async(request)
        self.future.add_done_callback(self.behavior_response_callback)

    def behavior_response_callback(self, future):
        """Handle behavior execution response"""
        try:
            response = future.result()
            if response.success:
                self.get_logger().info(f'Success: {response.message}')
            else:
                self.get_logger().error(f'Failed: {response.message}')
        except Exception as e:
            self.get_logger().error(f'Service call failed: {e}')
```

### Actions

Actions in rclpy provide a way to handle long-running tasks with feedback:

```python
from rclpy.action import ActionServer, GoalResponse, CancelResponse
from your_robot_msgs.action import NavigateToPose
from geometry_msgs.msg import Pose
import math

class NavigationActionServer(Node):
    def __init__(self):
        super().__init__('navigation_action_server')

        # Create action server
        self._action_server = ActionServer(
            self,
            NavigateToPose,
            'navigate_to_pose',
            self.execute_callback,
            goal_callback=self.goal_callback,
            cancel_callback=self.cancel_callback
        )

    def goal_callback(self, goal_request):
        """Accept or reject navigation goals"""
        # Check if navigation is currently possible
        if self.is_navigation_safe():
            return GoalResponse.ACCEPT
        else:
            return GoalResponse.REJECT

    def cancel_callback(self, goal_handle):
        """Accept or reject cancellation requests"""
        return CancelResponse.ACCEPT

    async def execute_callback(self, goal_handle):
        """Execute the navigation goal"""
        self.get_logger().info('Executing navigation goal...')

        feedback_msg = NavigateToPose.Feedback()
        result = NavigateToPose.Result()

        target_pose = goal_handle.request.target_pose

        # Simulate navigation with feedback
        for i in range(100):
            if goal_handle.is_cancel_requested:
                goal_handle.canceled()
                result.success = False
                result.message = 'Navigation canceled'
                return result

            # Calculate progress
            distance_remaining = self.calculate_distance_to_goal(target_pose)
            progress = float(i)

            # Publish feedback
            feedback_msg.distance_remaining = distance_remaining
            feedback_msg.progress_percentage = progress
            goal_handle.publish_feedback(feedback_msg)

            # Simulate navigation step
            await self.navigation_step()

        # Navigation completed
        goal_handle.succeed()
        result.success = True
        result.message = 'Navigation completed successfully'
        return result
```

## Advanced rclpy Features

### Parameters

ROS 2 nodes can use parameters for configuration:

```python
from rclpy.parameter import Parameter

class ConfigurableController(Node):
    def __init__(self):
        super().__init__('configurable_controller')

        # Declare parameters with default values
        self.declare_parameter('control_frequency', 50)
        self.declare_parameter('max_velocity', 1.0)
        self.declare_parameter('safety_margin', 0.5)

        # Get parameter values
        self.control_freq = self.get_parameter('control_frequency').value
        self.max_vel = self.get_parameter('max_velocity').value
        self.safety_margin = self.get_parameter('safety_margin').value

        # Create timer based on parameter
        self.timer = self.create_timer(
            1.0 / self.control_freq,
            self.control_loop
        )

    def control_loop(self):
        """Main control loop using parameters"""
        # Use parameters in control calculations
        pass
```

### Timers

Timers are essential for periodic tasks:

```python
class PeriodicController(Node):
    def __init__(self):
        super().__init__('periodic_controller')

        # Create timers with different frequencies
        self.fast_timer = self.create_timer(0.01, self.high_freq_control)  # 100Hz
        self.medium_timer = self.create_timer(0.1, self.medium_freq_tasks)  # 10Hz
        self.slow_timer = self.create_timer(1.0, self.low_freq_tasks)  # 1Hz

    def high_freq_control(self):
        """High-frequency control tasks"""
        # Joint control, balance adjustments
        pass

    def medium_freq_tasks(self):
        """Medium-frequency tasks"""
        # State monitoring, basic planning
        pass

    def low_freq_tasks(self):
        """Low-frequency tasks"""
        # System diagnostics, log collection
        pass
```

### Quality of Service (QoS)

Proper QoS configuration is crucial for humanoid robots:

```python
from rclpy.qos import QoSProfile, ReliabilityPolicy, DurabilityPolicy

class QoSConfiguredNode(Node):
    def __init__(self):
        super().__init__('qos_configured_node')

        # High-frequency sensor data (best effort)
        self.sensor_pub = self.create_publisher(
            JointState,
            '/joint_states',
            QoSProfile(
                depth=10,
                reliability=ReliabilityPolicy.BEST_EFFORT,
                durability=DurabilityPolicy.VOLATILE
            )
        )

        # Critical control commands (reliable)
        self.control_pub = self.create_publisher(
            JointTrajectory,
            '/joint_trajectory',
            QoSProfile(
                depth=1,
                reliability=ReliabilityPolicy.RELIABLE,
                durability=DurabilityPolicy.VOLATILE
            )
        )

        # Configuration parameters (transient local)
        self.config_pub = self.create_publisher(
            String,
            '/robot_config',
            QoSProfile(
                depth=1,
                reliability=ReliabilityPolicy.RELIABLE,
                durability=DurabilityPolicy.TRANSIENT_LOCAL
            )
        )
```

## Best Practices for Humanoid Robotics

### Error Handling

```python
import traceback

class RobustController(Node):
    def safe_execute(self, func, *args, **kwargs):
        """Safely execute function with error handling"""
        try:
            return func(*args, **kwargs)
        except Exception as e:
            self.get_logger().error(f'Error in {func.__name__}: {e}')
            self.get_logger().error(traceback.format_exc())
            # Implement safe recovery
            self.emergency_stop()
            return None
```

### Threading Considerations

```python
import threading
from rclpy.executors import MultiThreadedExecutor

class ThreadedNode(Node):
    def __init__(self):
        super().__init__('threaded_node')

        # Use threading lock for shared data
        self.lock = threading.Lock()
        self.shared_data = {}

    def thread_safe_update(self, key, value):
        """Thread-safe data update"""
        with self.lock:
            self.shared_data[key] = value
```

### Performance Optimization

For humanoid robots, performance is critical:

1. **Use appropriate message types**: Avoid overly complex messages
2. **Optimize serialization**: Use efficient data structures
3. **Manage memory**: Be mindful of message allocation
4. **Use zero-copy where possible**: For high-frequency data

## Integration with AI/ML Libraries

Python's strength in AI/ML makes rclpy particularly valuable for humanoid robots:

```python
import numpy as np
import tensorflow as tf
from sensor_msgs.msg import Image
from cv_bridge import CvBridge

class AIPoweredController(Node):
    def __init__(self):
        super().__init__('ai_powered_controller')

        self.bridge = CvBridge()
        self.model = self.load_ai_model()

        self.image_sub = self.create_subscription(
            Image,
            '/camera/image_raw',
            self.image_callback,
            10
        )

    def image_callback(self, msg):
        """Process image with AI model"""
        cv_image = self.bridge.imgmsg_to_cv2(msg, desired_encoding='bgr8')

        # Run AI inference
        prediction = self.model.predict(cv_image)

        # Use prediction for robot control
        self.process_vision_prediction(prediction)
```

rclpy provides a powerful and flexible way to develop humanoid robot applications in Python, combining the ease of Python development with the robustness of ROS 2's communication infrastructure. Understanding these concepts is essential for building responsive and reliable humanoid robot systems.