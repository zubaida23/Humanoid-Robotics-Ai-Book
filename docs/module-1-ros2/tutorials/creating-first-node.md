# Tutorial: Creating Your First ROS 2 Node

This tutorial guides you through creating your first ROS 2 node using Python, which is fundamental to understanding how ROS 2 functions as the nervous system of a humanoid robot.

## Prerequisites

Before starting this tutorial, ensure you have:
- Completed the "Setting Up Your ROS 2 Environment" tutorial
- Your ROS 2 workspace is properly set up
- Basic Python programming knowledge

## Learning Objectives

By the end of this tutorial, you will be able to:
- Create a basic ROS 2 publisher node
- Create a basic ROS 2 subscriber node
- Understand the publish-subscribe communication pattern
- Run and test your ROS 2 nodes

## Creating a Publisher Node

### 1. Navigate to Your Package
```bash
cd ~/ros2_ws/src/my_robot_pkg
```

### 2. Create the Publisher Script
Create a new file `my_robot_pkg/my_robot_pkg/talker.py`:

```python
#!/usr/bin/env python3
# File: talker.py
# Description: Basic ROS 2 publisher node
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

import rclpy
from rclpy.node import Node
from std_msgs.msg import String


class MinimalPublisher(Node):
    """A simple publisher node that sends messages."""

    def __init__(self):
        """Initialize the publisher node."""
        super().__init__('minimal_publisher')
        self.publisher_ = self.create_publisher(String, 'topic', 10)
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        """Callback function that publishes messages at regular intervals."""
        msg = String()
        msg.data = f'Hello World: {self.i}'
        self.publisher_.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')
        self.i += 1


def main(args=None):
    """Main function to run the publisher node."""
    rclpy.init(args=args)
    minimal_publisher = MinimalPublisher()

    try:
        rclpy.spin(minimal_publisher)
    except KeyboardInterrupt:
        pass
    finally:
        minimal_publisher.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

### 3. Create a Subscriber Script
Create a new file `my_robot_pkg/my_robot_pkg/listener.py`:

```python
#!/usr/bin/env python3
# File: listener.py
# Description: Basic ROS 2 subscriber node
# Author: Book Authors
# Date: 2025-12-17
# License: Apache 2.0
#
# Related to: Module 1 - The Robotic Nervous System (ROS 2)

import rclpy
from rclpy.node import Node
from std_msgs.msg import String


class MinimalSubscriber(Node):
    """A simple subscriber node that receives messages."""

    def __init__(self):
        """Initialize the subscriber node."""
        super().__init__('minimal_subscriber')
        self.subscription = self.create_subscription(
            String,
            'topic',
            self.listener_callback,
            10)
        self.subscription  # prevent unused variable warning

    def listener_callback(self, msg):
        """Callback function that processes received messages."""
        self.get_logger().info(f'I heard: "{msg.data}"')


def main(args=None):
    """Main function to run the subscriber node."""
    rclpy.init(args=args)
    minimal_subscriber = MinimalSubscriber()

    try:
        rclpy.spin(minimal_subscriber)
    except KeyboardInterrupt:
        pass
    finally:
        minimal_subscriber.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
```

## Making Scripts Executable

### 1. Make the Scripts Executable
```bash
chmod +x my_robot_pkg/my_robot_pkg/talker.py
chmod +x my_robot_pkg/my_robot_pkg/listener.py
```

### 2. Update setup.py
Edit the `setup.py` file in your package to include the entry points:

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
        ],
    },
)
```

## Building and Running the Nodes

### 1. Build Your Package
```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_pkg
source install/setup.bash
```

### 2. Run the Publisher Node
Open a new terminal and run:
```bash
source ~/ros2_ws/install/setup.bash
ros2 run my_robot_pkg talker
```

### 3. Run the Subscriber Node
Open another terminal and run:
```bash
source ~/ros2_ws/install/setup.bash
ros2 run my_robot_pkg listener
```

You should see the publisher sending messages and the subscriber receiving them.

## Understanding the Communication Pattern

This example demonstrates the fundamental publish-subscribe communication pattern in ROS 2:
- The **publisher** node sends messages to a topic named "topic"
- The **subscriber** node receives messages from the same topic
- This is analogous to how neurons in the nervous system communicate through synapses

## Advanced Example: Publisher with Custom Message

### 1. Create a Custom Message
Create a directory for custom messages:
```bash
mkdir -p ~/ros2_ws/src/my_robot_pkg/my_robot_pkg/msg
```

Create a custom message file `~/ros2_ws/src/my_robot_pkg/my_robot_pkg/msg/RobotCommand.msg`:
```
string command
float64 x
float64 y
float64 z
```

### 2. Update package.xml
Add the following dependencies to your `package.xml`:
```xml
<depend>std_msgs</depend>
<build_depend>rosidl_default_generators</build_depend>
<exec_depend>rosidl_default_runtime</exec_depend>
<member_of_group>rosidl_interface_packages</member_of_group>
```

### 3. Update setup.py
Add the following to your `setup.py`:
```python
from setuptools import setup
from glob import glob
import os

package_name = 'my_robot_pkg'

setup(
    name=package_name,
    version='0.0.0',
    packages=find_packages(exclude=['test']),
    data_files=[
        ('share/ament_index/resource_index/packages',
            ['resource/' + package_name]),
        ('share/' + package_name, ['package.xml']),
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
        ],
    },
    # Add this for custom messages
    packages=find_packages(),
    package_data={
        'my_robot_pkg': ['msg/*.msg']
    },
    # Add this for custom messages
    executables=[
    ],
    # Add this for custom messages
    data_files=[
        ('share/ament_index/resource_index/packages',
            ['resource/' + package_name]),
        ('share/' + package_name, ['package.xml']),
        # Include all launch files
        (os.path.join('share', package_name), glob('launch/*launch.py'))
    ],
)
```

## Troubleshooting

### Common Issues

1. **Node not found**: Make sure you've built your package and sourced the workspace:
   ```bash
   cd ~/ros2_ws
   colcon build --packages-select my_robot_pkg
   source install/setup.bash
   ```

2. **Permission errors**: Ensure your Python files are executable:
   ```bash
   chmod +x my_robot_pkg/my_robot_pkg/*.py
   ```

3. **Import errors**: Verify that your package structure is correct and `__init__.py` files exist.

## Next Steps

Now that you've created your first ROS 2 nodes, proceed to the next tutorial: "Implementing Publisher-Subscriber Patterns" to learn more advanced communication techniques.

## Learning Objectives Achieved

After completing this tutorial, you should be able to:
- Create basic publisher and subscriber nodes in Python
- Understand the publish-subscribe communication pattern
- Build and run ROS 2 nodes
- Create custom message types (advanced)

**Difficulty**: Beginner
**Estimated Time**: 45-60 minutes