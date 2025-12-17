# Tutorial: Creating Services and Actions

This tutorial explores services and actions in ROS 2, which provide request-response communication patterns essential for humanoid robot control and coordination.

## Prerequisites

Before starting this tutorial, ensure you have:
- Completed previous ROS 2 tutorials
- Understanding of publisher-subscriber patterns
- Your ROS 2 workspace with the my_robot_pkg package

## Learning Objectives

By the end of this tutorial, you will be able to:
- Create and use ROS 2 services for request-response communication
- Implement ROS 2 actions for long-running tasks with feedback
- Understand when to use services vs actions vs topics
- Design service and action interfaces for humanoid robot control

## ROS 2 Services

Services provide synchronous request-response communication, similar to function calls in programming. They're ideal for tasks that have a clear request and response with bounded execution time.

### 1. Creating a Custom Service Definition

Create a directory for service definitions:
```bash
mkdir -p ~/ros2_ws/src/my_robot_pkg/my_robot_pkg/srv
```

Create a service definition file `~/ros2_ws/src/my_robot_pkg/my_robot_pkg/srv/RobotControl.srv`:
```
# Request: Command and target position
string command  # Command type: "move_to", "grip", "release", etc.
float64 x       # Target X coordinate
float64 y       # Target Y coordinate
float64 z       # Target Z coordinate

---
# Response: Execution result
bool success    # Whether the command was successful
string message  # Additional information about the result
float64 execution_time  # Time taken to execute the command
```

### 2. Update package.xml for Services

Add service dependencies to your `package.xml`:
```xml
<?xml version="1.0"?>
<?xml-model href="http://download.ros.org/schema/package_format3.xsd" schematypens="http://www.w3.org/2001/XMLSchema"?>
<package format="3">
  <name>my_robot_pkg</name>
  <version>0.0.0</version>
  <description>A simple ROS 2 package for humanoid robot tutorials</description>
  <maintainer email="your.email@example.com">Your Name</maintainer>
  <license>Apache License 2.0</license>

  <depend>rclpy</depend>
  <depend>std_msgs</depend>
  <depend>geometry_msgs</depend>

  <build_depend>rosidl_default_generators</build_depend>
  <exec_depend>rosidl_default_runtime</exec_depend>
  <member_of_group>rosidl_interface_packages</member_of_group>

  <test_depend>ament_copyright</test_depend>
  <test_depend>ament_flake8</test_depend>
  <test_depend>ament_pep257</test_depend>
  <test_depend>python3-pytest</test_depend>

  <export>
    <build_type>ament_python</build_type>
  </export>
</package>
```

### 3. Create a Service Server

Create a file `my_robot_pkg/my_robot_pkg/robot_control_server.py`:

```python
#!/usr/bin/env python3
# File: robot_control_server.py
# Description: Service server for robot control commands
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

import time
import rclpy
from rclpy.node import Node
from my_robot_pkg.srv import RobotControl  # Import your custom service


class RobotControlServer(Node):
    """A service server that handles robot control commands."""

    def __init__(self):
        """Initialize the service server node."""
        super().__init__('robot_control_server')

        # Create the service
        self.srv = self.create_service(
            RobotControl,
            'robot_control',
            self.handle_robot_control
        )

        self.get_logger().info('Robot control service server started')

    def handle_robot_control(self, request, response):
        """Handle incoming robot control requests."""
        self.get_logger().info(
            f'Received command: {request.command} '
            f'to position ({request.x}, {request.y}, {request.z})'
        )

        # Simulate command execution
        start_time = time.time()

        # Process the command based on type
        if request.command == 'move_to':
            # Simulate movement to position
            self.get_logger().info(f'Moving to position ({request.x}, {request.y}, {request.z})')
            time.sleep(1)  # Simulate movement time
            response.success = True
            response.message = f'Moved to position ({request.x}, {request.y}, {request.z})'
        elif request.command == 'grip':
            # Simulate gripping action
            self.get_logger().info('Gripping object')
            time.sleep(0.5)  # Simulate gripping time
            response.success = True
            response.message = 'Object gripped successfully'
        elif request.command == 'release':
            # Simulate releasing action
            self.get_logger().info('Releasing object')
            time.sleep(0.5)  # Simulate releasing time
            response.success = True
            response.message = 'Object released successfully'
        else:
            # Unknown command
            response.success = False
            response.message = f'Unknown command: {request.command}'

        # Calculate execution time
        response.execution_time = time.time() - start_time

        self.get_logger().info(
            f'Service response: success={response.success}, '
            f'message="{response.message}", '
            f'execution_time={response.execution_time:.2f}s'
        )

        return response


def main(args=None):
    """Main function to run the service server."""
    rclpy.init(args=args)
    robot_control_server = RobotControlServer()

    try:
        rclpy.spin(robot_control_server)
    except KeyboardInterrupt:
        pass
    finally:
        robot_control_server.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### 4. Create a Service Client

Create a file `my_robot_pkg/my_robot_pkg/robot_control_client.py`:

```python
#!/usr/bin/env python3
# File: robot_control_client.py
# Description: Service client for robot control commands
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

import sys
import rclpy
from rclpy.node import Node
from my_robot_pkg.srv import RobotControl


class RobotControlClient(Node):
    """A service client that sends robot control commands."""

    def __init__(self):
        """Initialize the service client node."""
        super().__init__('robot_control_client')

        # Create the client
        self.cli = self.create_client(RobotControl, 'robot_control')

        # Wait for service to be available
        while not self.cli.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Service not available, waiting again...')

        self.get_logger().info('Service client connected')

    def send_command(self, command, x=0.0, y=0.0, z=0.0):
        """Send a robot control command."""
        request = RobotControl.Request()
        request.command = command
        request.x = x
        request.y = y
        request.z = z

        self.get_logger().info(
            f'Sending command: {command} to ({x}, {y}, {z})'
        )

        # Call the service asynchronously
        future = self.cli.call_async(request)
        rclpy.spin_until_future_complete(self, future)

        if future.result() is not None:
            response = future.result()
            self.get_logger().info(
                f'Service response: success={response.success}, '
                f'message="{response.message}", '
                f'execution_time={response.execution_time:.2f}s'
            )
            return response
        else:
            self.get_logger().error('Service call failed')
            return None


def main(args=None):
    """Main function to run the service client."""
    rclpy.init(args=args)
    robot_control_client = RobotControlClient()

    # Get command from command line arguments
    if len(sys.argv) != 5:
        print('Usage: ros2 run my_robot_pkg robot_control_client <command> <x> <y> <z>')
        print('Example: ros2 run my_robot_pkg robot_control_client move_to 1.0 2.0 3.0')
        return

    command = sys.argv[1]
    try:
        x = float(sys.argv[2])
        y = float(sys.argv[3])
        z = float(sys.argv[4])
    except ValueError:
        print('Coordinates must be numbers')
        return

    response = robot_control_client.send_command(command, x, y, z)

    robot_control_client.destroy_node()
    rclpy.shutdown()


if __name__ == '__main__':
    main()
```

## ROS 2 Actions

Actions provide asynchronous request-response communication with feedback, ideal for long-running tasks. They're perfect for humanoid robot navigation, manipulation, and other complex behaviors.

### 1. Creating a Custom Action Definition

Create a directory for action definitions:
```bash
mkdir -p ~/ros2_ws/src/my_robot_pkg/my_robot_pkg/action
```

Create an action definition file `~/ros2_ws/src/my_robot_pkg/my_robot_pkg/action/Navigation.action`:
```
# Goal: Target position and orientation
float64 x
float64 y
float64 z
float64 rotation  # In radians

---
# Result: Navigation outcome
bool success
string message
float64 final_x
float64 final_y
float64 final_z

---
# Feedback: Current progress
float64 current_x
float64 current_y
float64 current_z
float64 distance_remaining
string status
```

### 2. Create an Action Server

Create a file `my_robot_pkg/my_robot_pkg/navigation_server.py`:

```python
#!/usr/bin/env python3
# File: navigation_server.py
# Description: Action server for robot navigation
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

import time
import math
import rclpy
from rclpy.action import ActionServer, CancelResponse, GoalResponse
from rclpy.node import Node
from my_robot_pkg.action import Navigation  # Import your custom action


class NavigationServer(Node):
    """An action server that handles robot navigation goals."""

    def __init__(self):
        """Initialize the action server node."""
        super().__init__('navigation_server')

        # Create the action server
        self._action_server = ActionServer(
            self,
            Navigation,
            'navigate_to_pose',
            execute_callback=self.execute_callback,
            goal_callback=self.goal_callback,
            cancel_callback=self.cancel_callback
        )

        self.get_logger().info('Navigation action server started')

    def goal_callback(self, goal_request):
        """Accept or reject a goal."""
        self.get_logger().info('Received navigation goal request')
        # Accept all goals for this example
        return GoalResponse.ACCEPT

    def cancel_callback(self, goal_handle):
        """Accept or reject a cancel request."""
        self.get_logger().info('Received cancel request')
        # Accept all cancel requests for this example
        return CancelResponse.ACCEPT

    def execute_callback(self, goal_handle):
        """Execute the navigation goal."""
        self.get_logger().info('Executing navigation goal...')

        # Get the goal
        goal = goal_handle.request

        # Initial feedback
        feedback_msg = Navigation.Feedback()
        feedback_msg.current_x = 0.0
        feedback_msg.current_y = 0.0
        feedback_msg.current_z = 0.0
        feedback_msg.distance_remaining = math.sqrt(
            goal.x**2 + goal.y**2 + goal.z**2
        )
        feedback_msg.status = 'Navigating to target'

        # Simulate navigation progress
        steps = 10
        for i in range(steps):
            if goal_handle.is_cancel_requested:
                goal_handle.canceled()
                self.get_logger().info('Navigation canceled')
                result = Navigation.Result()
                result.success = False
                result.message = 'Navigation was canceled'
                result.final_x = feedback_msg.current_x
                result.final_y = feedback_msg.current_y
                result.final_z = feedback_msg.current_z
                return result

            # Update feedback
            progress = (i + 1) / steps
            feedback_msg.current_x = goal.x * progress
            feedback_msg.current_y = goal.y * progress
            feedback_msg.current_z = goal.z * progress
            feedback_msg.distance_remaining = math.sqrt(
                (goal.x - feedback_msg.current_x)**2 +
                (goal.y - feedback_msg.current_y)**2 +
                (goal.z - feedback_msg.current_z)**2
            )
            feedback_msg.status = f'Navigating... {int(progress * 100)}% complete'

            # Publish feedback
            goal_handle.publish_feedback(feedback_msg)
            self.get_logger().info(
                f'Feedback: {feedback_msg.status}, '
                f'distance remaining: {feedback_msg.distance_remaining:.2f}'
            )

            # Simulate movement time
            time.sleep(0.5)

        # Goal succeeded
        goal_handle.succeed()

        result = Navigation.Result()
        result.success = True
        result.message = 'Navigation completed successfully'
        result.final_x = goal.x
        result.final_y = goal.y
        result.final_z = goal.z

        self.get_logger().info(
            f'Navigation completed: ({result.final_x}, {result.final_y}, {result.final_z})'
        )

        return result


def main(args=None):
    """Main function to run the action server."""
    rclpy.init(args=args)
    navigation_server = NavigationServer()

    try:
        rclpy.spin(navigation_server)
    except KeyboardInterrupt:
        pass
    finally:
        navigation_server.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### 3. Create an Action Client

Create a file `my_robot_pkg/my_robot_pkg/navigation_client.py`:

```python
#!/usr/bin/env python3
# File: navigation_client.py
# Description: Action client for robot navigation
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

import sys
import rclpy
from rclpy.action import ActionClient
from rclpy.node import Node
from my_robot_pkg.action import Navigation


class NavigationClient(Node):
    """An action client that sends navigation goals."""

    def __init__(self):
        """Initialize the action client node."""
        super().__init__('navigation_client')

        # Create the action client
        self._action_client = ActionClient(
            self,
            Navigation,
            'navigate_to_pose'
        )

    def send_goal(self, x=0.0, y=0.0, z=0.0):
        """Send a navigation goal."""
        # Wait for the action server to be available
        self.get_logger().info('Waiting for action server...')
        self._action_client.wait_for_server()

        # Create the goal
        goal_msg = Navigation.Goal()
        goal_msg.x = x
        goal_msg.y = y
        goal_msg.z = z

        self.get_logger().info(
            f'Sending navigation goal: ({x}, {y}, {z})'
        )

        # Send the goal
        send_goal_future = self._action_client.send_goal_async(
            goal_msg,
            feedback_callback=self.feedback_callback
        )

        # Add done callback
        send_goal_future.add_done_callback(self.goal_response_callback)

        return send_goal_future

    def goal_response_callback(self, future):
        """Handle the goal response."""
        goal_handle = future.result()
        if not goal_handle.accepted:
            self.get_logger().info('Goal rejected')
            return

        self.get_logger().info('Goal accepted')

        # Get the result
        get_result_future = goal_handle.get_result_async()
        get_result_future.add_done_callback(self.get_result_callback)

    def get_result_callback(self, future):
        """Handle the result."""
        result = future.result().result
        self.get_logger().info(
            f'Result: success={result.success}, '
            f'message="{result.message}", '
            f'final position=({result.final_x}, {result.final_y}, {result.final_z})'
        )

        # Shutdown after receiving result
        rclpy.shutdown()

    def feedback_callback(self, feedback_msg):
        """Handle feedback during execution."""
        feedback = feedback_msg.feedback
        self.get_logger().info(
            f'Feedback: {feedback.status}, '
            f'distance remaining: {feedback.distance_remaining:.2f}'
        )


def main(args=None):
    """Main function to run the action client."""
    rclpy.init(args=args)
    navigation_client = NavigationClient()

    # Get target coordinates from command line arguments
    if len(sys.argv) != 4:
        print('Usage: ros2 run my_robot_pkg navigation_client <x> <y> <z>')
        print('Example: ros2 run my_robot_pkg navigation_client 1.0 2.0 3.0')
        return

    try:
        x = float(sys.argv[1])
        y = float(sys.argv[2])
        z = float(sys.argv[3])
    except ValueError:
        print('Coordinates must be numbers')
        return

    # Send the navigation goal
    navigation_client.send_goal(x, y, z)

    # Spin to process callbacks
    rclpy.spin(navigation_client)


if __name__ == '__main__':
    main()
```

## Building and Testing Services and Actions

### 1. Update setup.py for Services and Actions
Add the new scripts to the `setup.py` entry points:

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
    ],
},
```

### 2. Build the Package with Services
```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_pkg --symlink-install
source install/setup.bash
```

### 3. Test the Service
Terminal 1 (service server):
```bash
source ~/ros2_ws/install/setup.bash
ros2 run my_robot_pkg robot_control_server
```

Terminal 2 (service client):
```bash
source ~/ros2_ws/install/setup.bash
ros2 run my_robot_pkg robot_control_client move_to 1.0 2.0 3.0
```

### 4. Test the Action
Terminal 1 (action server):
```bash
source ~/ros2_ws/install/setup.bash
ros2 run my_robot_pkg navigation_server
```

Terminal 2 (action client):
```bash
source ~/ros2_ws/install/setup.bash
ros2 run my_robot_pkg navigation_client 1.0 2.0 3.0
```

## When to Use Each Communication Pattern

### Topics (Publish-Subscribe)
- **Use for**: Continuous data streams, sensor data, status updates
- **Example**: Camera images, laser scans, joint states
- **Characteristics**: Asynchronous, many-to-many, fire-and-forget

### Services (Request-Response)
- **Use for**: Discrete operations with clear outcomes, configuration
- **Example**: Saving a map, setting robot parameters, simple commands
- **Characteristics**: Synchronous, one-to-one, request-response

### Actions (Goal-Feedback-Result)
- **Use for**: Long-running operations with progress feedback
- **Example**: Navigation, manipulation, calibration
- **Characteristics**: Asynchronous, with feedback, cancellable

## Understanding the Nervous System Analogy

In the context of a humanoid robot's nervous system:
- **Topics** are like sensory nerves that continuously transmit information
- **Services** are like reflexes that provide immediate responses to stimuli
- **Actions** are like complex motor programs that execute over time with feedback

## Troubleshooting

### Common Issues

1. **Service/action not found**: Ensure the server is running before the client
2. **Interface definitions**: Make sure service/action files are properly defined and built
3. **Import errors**: Verify the generated service/action modules are available after build

## Next Steps

Now that you've mastered services and actions, proceed to the next tutorial: "Working with Launch Files" to learn how to orchestrate multiple nodes.

## Learning Objectives Achieved

After completing this tutorial, you should be able to:
- Create custom service definitions for request-response communication
- Implement service servers and clients
- Design action interfaces for long-running tasks
- Understand when to use services vs actions vs topics
- Implement feedback mechanisms for complex operations

**Difficulty**: Intermediate
**Estimated Time**: 75-90 minutes