# Tutorial: Implementing Publisher-Subscriber Patterns

This tutorial explores advanced publisher-subscriber patterns in ROS 2, which are essential for creating the communication infrastructure of a humanoid robot nervous system.

## Prerequisites

Before starting this tutorial, ensure you have:
- Completed the "Creating Your First ROS 2 Node" tutorial
- Understanding of basic ROS 2 concepts
- Your ROS 2 workspace with the my_robot_pkg package

## Learning Objectives

By the end of this tutorial, you will be able to:
- Implement multiple publishers and subscribers
- Use Quality of Service (QoS) settings for reliable communication
- Create nodes that both publish and subscribe
- Handle message synchronization and timing

## Advanced Publisher Pattern: Multiple Topics

### 1. Create a Multi-Publisher Node
Create a new file `my_robot_pkg/my_robot_pkg/multi_publisher.py`:

```python
#!/usr/bin/env python3
# File: multi_publisher.py
# Description: Publisher node that sends to multiple topics
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Int32, Float32


class MultiPublisher(Node):
    """A publisher node that sends messages to multiple topics."""

    def __init__(self):
        """Initialize the multi-publisher node."""
        super().__init__('multi_publisher')

        # Create publishers for different topics
        self.string_publisher = self.create_publisher(String, 'string_topic', 10)
        self.int_publisher = self.create_publisher(Int32, 'int_topic', 10)
        self.float_publisher = self.create_publisher(Float32, 'float_topic', 10)

        # Set timer for periodic publishing
        timer_period = 1.0  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        """Callback function that publishes to multiple topics."""
        # Create and publish string message
        string_msg = String()
        string_msg.data = f'String message: {self.i}'
        self.string_publisher.publish(string_msg)
        self.get_logger().info(f'Publishing string: "{string_msg.data}"')

        # Create and publish integer message
        int_msg = Int32()
        int_msg.data = self.i
        self.int_publisher.publish(int_msg)
        self.get_logger().info(f'Publishing integer: {int_msg.data}')

        # Create and publish float message
        float_msg = Float32()
        float_msg.data = float(self.i) * 0.5
        self.float_publisher.publish(float_msg)
        self.get_logger().info(f'Publishing float: {float_msg.data}')

        self.i += 1


def main(args=None):
    """Main function to run the multi-publisher node."""
    rclpy.init(args=args)
    multi_publisher = MultiPublisher()

    try:
        rclpy.spin(multi_publisher)
    except KeyboardInterrupt:
        pass
    finally:
        multi_publisher.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### 2. Create a Multi-Subscriber Node
Create a new file `my_robot_pkg/my_robot_pkg/multi_subscriber.py`:

```python
#!/usr/bin/env python3
# File: multi_subscriber.py
# Description: Subscriber node that receives from multiple topics
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Int32, Float32


class MultiSubscriber(Node):
    """A subscriber node that receives messages from multiple topics."""

    def __init__(self):
        """Initialize the multi-subscriber node."""
        super().__init__('multi_subscriber')

        # Create subscribers for different topics
        self.string_subscription = self.create_subscription(
            String,
            'string_topic',
            self.string_callback,
            10)
        self.int_subscription = self.create_subscription(
            Int32,
            'int_topic',
            self.int_callback,
            10)
        self.float_subscription = self.create_subscription(
            Float32,
            'float_topic',
            self.float_callback,
            10)

    def string_callback(self, msg):
        """Callback function for string messages."""
        self.get_logger().info(f'String received: "{msg.data}"')

    def int_callback(self, msg):
        """Callback function for integer messages."""
        self.get_logger().info(f'Integer received: {msg.data}')

    def float_callback(self, msg):
        """Callback function for float messages."""
        self.get_logger().info(f'Float received: {msg.data}')


def main(args=None):
    """Main function to run the multi-subscriber node."""
    rclpy.init(args=args)
    multi_subscriber = MultiSubscriber()

    try:
        rclpy.spin(multi_subscriber)
    except KeyboardInterrupt:
        pass
    finally:
        multi_subscriber.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

## Quality of Service (QoS) Settings

### 1. Publisher with Custom QoS
Create a file `my_robot_pkg/my_robot_pkg/qos_publisher.py`:

```python
#!/usr/bin/env python3
# File: qos_publisher.py
# Description: Publisher with custom QoS settings
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, ReliabilityPolicy, DurabilityPolicy
from std_msgs.msg import String


class QoSPublisher(Node):
    """A publisher node with custom QoS settings."""

    def __init__(self):
        """Initialize the QoS publisher node."""
        super().__init__('qos_publisher')

        # Create a QoS profile with specific settings
        qos_profile = QoSProfile(
            depth=10,
            reliability=ReliabilityPolicy.RELIABLE,  # Ensure delivery
            durability=DurabilityPolicy.VOLATILE,    # Don't keep old messages
        )

        self.publisher_ = self.create_publisher(String, 'qos_topic', qos_profile)
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        """Callback function that publishes with QoS settings."""
        msg = String()
        msg.data = f'QoS message: {self.i}'
        self.publisher_.publish(msg)
        self.get_logger().info(f'Publishing with QoS: "{msg.data}"')
        self.i += 1


def main(args=None):
    """Main function to run the QoS publisher node."""
    rclpy.init(args=args)
    qos_publisher = QoSPublisher()

    try:
        rclpy.spin(qos_publisher)
    except KeyboardInterrupt:
        pass
    finally:
        qos_publisher.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### 2. Subscriber with Matching QoS
Create a file `my_robot_pkg/my_robot_pkg/qos_subscriber.py`:

```python
#!/usr/bin/env python3
# File: qos_subscriber.py
# Description: Subscriber with matching QoS settings
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

import rclpy
from rclpy.node import Node
from rclpy.qos import QoSProfile, ReliabilityPolicy, DurabilityPolicy
from std_msgs.msg import String


class QoSSubscriber(Node):
    """A subscriber node with matching QoS settings."""

    def __init__(self):
        """Initialize the QoS subscriber node."""
        super().__init__('qos_subscriber')

        # Create a QoS profile that matches the publisher
        qos_profile = QoSProfile(
            depth=10,
            reliability=ReliabilityPolicy.RELIABLE,
            durability=DurabilityPolicy.VOLATILE,
        )

        self.subscription = self.create_subscription(
            String,
            'qos_topic',
            self.listener_callback,
            qos_profile)
        self.subscription  # prevent unused variable warning

    def listener_callback(self, msg):
        """Callback function that processes QoS messages."""
        self.get_logger().info(f'QoS message received: "{msg.data}"')


def main(args=None):
    """Main function to run the QoS subscriber node."""
    rclpy.init(args=args)
    qos_subscriber = QoSSubscriber()

    try:
        rclpy.spin(qos_subscriber)
    except KeyboardInterrupt:
        pass
    finally:
        qos_subscriber.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

## Publisher-Subscriber Combined Node

### 1. Create a Relay Node
Create a file `my_robot_pkg/my_robot_pkg/relay_node.py`:

```python
#!/usr/bin/env python3
# File: relay_node.py
# Description: Node that both subscribes and publishes
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

import rclpy
from rclpy.node import Node
from std_msgs.msg import String


class RelayNode(Node):
    """A node that subscribes to one topic and publishes to another."""

    def __init__(self):
        """Initialize the relay node."""
        super().__init__('relay_node')

        # Create subscriber
        self.subscription = self.create_subscription(
            String,
            'input_topic',
            self.input_callback,
            10)

        # Create publisher
        self.publisher_ = self.create_publisher(String, 'output_topic', 10)

    def input_callback(self, msg):
        """Process incoming message and relay it."""
        # Process the message (in this case, just add a prefix)
        processed_msg = String()
        processed_msg.data = f'[RELAYED] {msg.data}'

        # Publish the processed message
        self.publisher_.publish(processed_msg)
        self.get_logger().info(f'Relayed: "{msg.data}" -> "{processed_msg.data}"')


def main(args=None):
    """Main function to run the relay node."""
    rclpy.init(args=args)
    relay_node = RelayNode()

    try:
        rclpy.spin(relay_node)
    except KeyboardInterrupt:
        pass
    finally:
        relay_node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

## Building and Testing

### 1. Update setup.py for New Scripts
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
    ],
},
```

### 2. Build the Package
```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_pkg
source install/setup.bash
```

### 3. Test Multi-Publisher and Multi-Subscriber
Terminal 1:
```bash
source ~/ros2_ws/install/setup.bash
ros2 run my_robot_pkg multi_publisher
```

Terminal 2:
```bash
source ~/ros2_ws/install/setup.bash
ros2 run my_robot_pkg multi_subscriber
```

### 4. Test QoS Settings
Terminal 1:
```bash
source ~/ros2_ws/install/setup.bash
ros2 run my_robot_pkg qos_publisher
```

Terminal 2:
```bash
source ~/ros2_ws/install/setup.bash
ros2 run my_robot_pkg qos_subscriber
```

### 5. Test Relay Node
Terminal 1 (input publisher):
```bash
source ~/ros2_ws/install/setup.bash
ros2 topic pub /input_topic std_msgs/String "data: 'Hello from input'"
```

Terminal 2 (relay node):
```bash
source ~/ros2_ws/install/setup.bash
ros2 run my_robot_pkg relay_node
```

Terminal 3 (output subscriber):
```bash
source ~/ros2_ws/install/setup.bash
ros2 topic echo /output_topic
```

## Understanding the Patterns

These examples demonstrate important publisher-subscriber patterns:
1. **Multi-topic communication**: A node can communicate on multiple topics simultaneously
2. **QoS settings**: Control reliability, durability, and other communication properties
3. **Relay patterns**: Nodes that process and forward information (like neural relay stations)
4. **Synchronization**: How nodes coordinate timing and message handling

## Troubleshooting

### Common Issues

1. **QoS mismatch**: Ensure publisher and subscriber QoS settings are compatible
2. **Topic names**: Verify topic names match between publishers and subscribers
3. **Node names**: Use unique node names to avoid conflicts

## Next Steps

Now that you've mastered publisher-subscriber patterns, proceed to the next tutorial: "Creating Services and Actions" to learn about request-response communication patterns.

## Learning Objectives Achieved

After completing this tutorial, you should be able to:
- Implement nodes that publish to multiple topics
- Use Quality of Service (QoS) settings for reliable communication
- Create nodes that both publish and subscribe
- Understand message synchronization and timing considerations

**Difficulty**: Intermediate
**Estimated Time**: 60-75 minutes