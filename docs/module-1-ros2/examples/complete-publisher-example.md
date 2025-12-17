# Complete ROS 2 Publisher Example

This example demonstrates a complete, production-ready ROS 2 publisher node for humanoid robot applications.

## Complete Publisher Code

```python
#!/usr/bin/env python3
# File: complete_publisher.py
# Description: Production-ready ROS 2 publisher for humanoid robot
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, ReliabilityPolicy, DurabilityPolicy
from std_msgs.msg import String
from geometry_msgs.msg import Twist
from sensor_msgs.msg import JointState
import math
import time


class HumanoidPublisher(Node):
    """
    A production-ready publisher node for humanoid robot applications.

    This node demonstrates best practices for ROS 2 publisher development
    including proper QoS settings, error handling, and lifecycle management.
    """

    def __init__(self):
        """Initialize the humanoid publisher node."""
        super().__init__('humanoid_publisher')

        # Define QoS profile for reliable communication
        qos_profile = QoSProfile(
            depth=10,
            reliability=ReliabilityPolicy.RELIABLE,
            durability=DurabilityPolicy.VOLATILE,
        )

        # Create publishers for different message types
        self.cmd_vel_publisher = self.create_publisher(
            Twist,
            'cmd_vel',
            qos_profile
        )

        self.joint_state_publisher = self.create_publisher(
            JointState,
            'joint_states',
            qos_profile
        )

        self.status_publisher = self.create_publisher(
            String,
            'robot_status',
            qos_profile
        )

        # Timer for periodic publishing
        timer_period = 0.1  # 10 Hz
        self.timer = self.create_timer(timer_period, self.timer_callback)

        # Robot state variables
        self.time_counter = 0.0
        self.joint_positions = [0.0] * 10  # Example: 10 joints
        self.get_logger().info('Humanoid publisher initialized')

    def timer_callback(self):
        """Callback function that publishes robot data at regular intervals."""
        try:
            # Update robot state
            self.time_counter += 0.1

            # Publish command velocity
            cmd_vel_msg = self.create_cmd_vel_message()
            self.cmd_vel_publisher.publish(cmd_vel_msg)

            # Publish joint states
            joint_state_msg = self.create_joint_state_message()
            self.joint_state_publisher.publish(joint_state_msg)

            # Publish status
            status_msg = self.create_status_message()
            self.status_publisher.publish(status_msg)

            self.get_logger().debug(f'Published robot data at t={self.time_counter:.1f}s')

        except Exception as e:
            self.get_logger().error(f'Error in timer callback: {str(e)}')

    def create_cmd_vel_message(self):
        """Create a Twist message for robot velocity commands."""
        msg = Twist()

        # Create a circular motion pattern
        linear_speed = 0.5  # m/s
        angular_speed = 0.3  # rad/s

        msg.linear.x = linear_speed * math.cos(self.time_counter)
        msg.linear.y = linear_speed * math.sin(self.time_counter)
        msg.angular.z = angular_speed

        return msg

    def create_joint_state_message(self):
        """Create a JointState message for robot joint positions."""
        msg = JointState()

        # Set header
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.header.frame_id = 'base_link'

        # Define joint names
        msg.name = [
            'left_hip_joint', 'left_knee_joint', 'left_ankle_joint',
            'right_hip_joint', 'right_knee_joint', 'right_ankle_joint',
            'left_shoulder_joint', 'left_elbow_joint',
            'right_shoulder_joint', 'right_elbow_joint'
        ]

        # Update joint positions with animated values
        for i in range(len(self.joint_positions)):
            self.joint_positions[i] = 0.5 * math.sin(self.time_counter + i * 0.5)

        msg.position = self.joint_positions
        msg.velocity = [0.0] * len(self.joint_positions)
        msg.effort = [0.0] * len(self.joint_positions)

        return msg

    def create_status_message(self):
        """Create a status message for robot state."""
        msg = String()

        # Create status message based on robot state
        if self.time_counter % 10 < 5:
            status = "ACTIVE"
        else:
            status = "IDLE"

        msg.data = f'Robot status: {status}, time: {self.time_counter:.2f}s'

        return msg


def main(args=None):
    """Main function to run the humanoid publisher node."""
    rclpy.init(args=args)
    humanoid_publisher = HumanoidPublisher()

    try:
        rclpy.spin(humanoid_publisher)
    except KeyboardInterrupt:
        print('Interrupted by user')
    except Exception as e:
        print(f'Unhandled exception: {str(e)}')
    finally:
        humanoid_publisher.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

## Package Configuration

To use this publisher, you'll need to update your `package.xml` to include the required dependencies:

```xml
<?xml version="1.0"?>
<?xml-model href="http://download.ros.org/schema/package_format3.xsd" schematypens="http://www.w3.org/2001/XMLSchema"?>
<package format="3">
  <name>my_robot_pkg</name>
  <version>0.0.0</version>
  <description>A production-ready ROS 2 package for humanoid robot examples</description>
  <maintainer email="your.email@example.com">Your Name</maintainer>
  <license>Apache License 2.0</license>

  <depend>rclpy</depend>
  <depend>std_msgs</depend>
  <depend>geometry_msgs</depend>
  <depend>sensor_msgs</depend>

  <test_depend>ament_copyright</test_depend>
  <test_depend>ament_flake8</test_depend>
  <test_depend>ament_pep257</test_depend>
  <test_depend>python3-pytest</test_depend>

  <export>
    <build_type>ament_python</build_type>
  </export>
</package>
```

And add the script to your `setup.py`:

```python
entry_points={
    'console_scripts': [
        'humanoid_publisher = my_robot_pkg.complete_publisher:main',
        # ... other entries
    ],
},
```

## Usage Instructions

1. Build your package:
```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_pkg
source install/setup.bash
```

2. Run the publisher:
```bash
ros2 run my_robot_pkg humanoid_publisher
```

3. Monitor the published topics:
```bash
# Monitor command velocity
ros2 topic echo /cmd_vel

# Monitor joint states
ros2 topic echo /joint_states

# Monitor status
ros2 topic echo /robot_status
```

## Key Features

This complete publisher example includes:

1. **Proper QoS settings** for reliable communication
2. **Error handling** with try-catch blocks
3. **Multiple publishers** for different message types
4. **Production-ready logging** with appropriate levels
5. **Proper resource cleanup** in the finally block
6. **Comprehensive documentation** with docstrings
7. **Realistic humanoid robot data** with joint states and velocities

## Learning Objectives Achieved

This example demonstrates:
- Production-ready ROS 2 node structure
- Proper QoS configuration for different use cases
- Error handling and resource management
- Multiple publisher coordination
- Realistic humanoid robot data generation

**Difficulty**: Advanced