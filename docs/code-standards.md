# Code Example Standards

This document establishes standards for code examples throughout the Physical AI & Humanoid Robotics book to ensure consistency, readability, and technical accuracy.

## Code Format Standards

### Language-Specific Guidelines

#### Python (Primary for ROS 2)
```python
# Import statements at the top, grouped and ordered
import os
import sys
from std_msgs.msg import String
import rclpy
from rclpy.node import Node

class MinimalPublisher(Node):
    """Example ROS 2 publisher node class."""

    def __init__(self):
        """Initialize the publisher node."""
        super().__init__('minimal_publisher')
        self.publisher_ = self.create_publisher(String, 'topic', 10)
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        """Callback function for the timer."""
        msg = String()
        msg.data = f'Hello World: {self.i}'
        self.publisher_.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')
        self.i += 1

def main(args=None):
    """Main function to run the publisher node."""
    rclpy.init(args=args)
    minimal_publisher = MinimalPublisher()
    rclpy.spin(minimal_publisher)
    minimal_publisher.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

#### C++ (For performance-critical applications)
```cpp
#include <chrono>
#include <functional>
#include <memory>
#include <string>
#include "rclcpp/rclcpp.hpp"
#include "std_msgs/msg/string.hpp"

using namespace std::chrono_literals;

class MinimalPublisher : public rclcpp::Node
{
public:
    MinimalPublisher()
    : Node("minimal_publisher"), count_(0)
    {
        publisher_ = this->create_publisher<std_msgs::msg::String>("topic", 10);
        timer_ = this->create_wall_timer(
            500ms, std::bind(&MinimalPublisher::timer_callback, this));
    }

private:
    void timer_callback()
    {
        auto message = std_msgs::msg::String();
        message.data = "Hello World: " + std::to_string(count_++);
        RCLCPP_INFO(this->get_logger(), "Publishing: '%s'", message.data.c_str());
        publisher_->publish(message);
    }
    rclcpp::TimerBase::SharedPtr timer_;
    rclcpp::Publisher<std_msgs::msg::String>::SharedPtr publisher_;
    size_t count_;
};

int main(int argc, char * argv[])
{
    rclcpp::init(argc, argv);
    rclcpp::spin(std::make_shared<MinimalPublisher>());
    rclcpp::shutdown();
    return 0;
}
```

#### Bash/Shell (For system commands)
```bash
#!/bin/bash
# ROS 2 workspace setup script

# Source ROS 2 installation
source /opt/ros/humble/setup.bash

# Create workspace if it doesn't exist
if [ ! -d "$HOME/ros2_ws/src" ]; then
    mkdir -p $HOME/ros2_ws/src
    cd $HOME/ros2_ws
    colcon build
    source install/setup.bash
    echo "ROS 2 workspace created and built successfully"
else
    echo "ROS 2 workspace already exists"
fi

# Add to bashrc if not already present
if ! grep -q "source $HOME/ros2_ws/install/setup.bash" ~/.bashrc; then
    echo "source $HOME/ros2_ws/install/setup.bash" >> ~/.bashrc
    echo "Added workspace sourcing to ~/.bashrc"
fi
```

## Code Documentation Standards

### Inline Comments
- Use comments to explain complex logic, not obvious operations
- Keep comments up-to-date with code changes
- Use complete sentences with proper punctuation
- Place comments above the line they refer to

### Function/Method Documentation
- Include purpose, parameters, return values, and exceptions
- Use language-appropriate docstring format
- Include example usage when beneficial

### File Headers
Each code file should include:
```python
# File: [filename]
# Description: [brief description of purpose]
# Author: [author name or "Book Authors"]
# Date: [YYYY-MM-DD]
# License: [appropriate license if applicable]
#
# Related to: [book section/module where applicable]
```

## Code Example Structure

### Complete Working Examples
All code examples should be:
- Complete and self-contained when possible
- Include necessary imports and setup
- Have clear entry points (main functions)
- Include error handling where appropriate
- Be testable in the book's target environment

### Modular Components
- Break complex examples into logical modules
- Use consistent naming conventions
- Provide clear interfaces between components
- Include usage examples for each module

### Configuration and Parameters
- Use configuration files or parameter systems where appropriate
- Include default values and explanations
- Show how to modify parameters for different use cases
- Document parameter ranges and constraints

## Code Quality Standards

### Naming Conventions
- **Variables**: Use descriptive names (e.g., `robot_position` not `pos`)
- **Functions**: Use action verbs (e.g., `calculate_distance`, `publish_message`)
- **Classes**: Use nouns (e.g., `RobotController`, `SensorProcessor`)
- **Constants**: Use uppercase with underscores (e.g., `MAX_SPEED`, `DEFAULT_TIMEOUT`)

### Error Handling
- Include appropriate error handling for common failure modes
- Use specific exception types when available
- Provide meaningful error messages
- Include recovery strategies where applicable

### Performance Considerations
- Optimize for the target hardware when applicable
- Include comments about performance implications
- Show both simple and optimized implementations when relevant
- Consider memory usage and computational complexity

## Testing and Validation

### Code Verification
- All examples should be tested in the target environment
- Include verification steps in the documentation
- Show expected output or behavior
- Provide troubleshooting tips

### Unit Tests
When appropriate, include simple unit tests:
```python
import unittest
from my_robot_module import RobotController

class TestRobotController(unittest.TestCase):
    def setUp(self):
        self.controller = RobotController()

    def test_initial_position(self):
        """Test that robot starts at origin."""
        self.assertEqual(self.controller.get_position(), (0, 0, 0))

    def test_move_forward(self):
        """Test forward movement."""
        initial_pos = self.controller.get_position()
        self.controller.move_forward(1.0)
        new_pos = self.controller.get_position()
        self.assertGreater(new_pos[0], initial_pos[0])
```

## Integration Standards

### ROS 2 Specific
- Follow ROS 2 best practices and conventions
- Use appropriate message types from standard packages
- Include proper node lifecycle management
- Show parameter configuration and usage
- Demonstrate proper launch file creation

### Isaac ROS Specific
- Use Isaac ROS naming conventions
- Include proper hardware acceleration setup
- Show GPU memory management
- Include performance optimization techniques

### Simulation Integration
- Show how code works in both simulation and real hardware
- Include simulation-specific configurations
- Demonstrate sensor data processing
- Show environment interaction patterns

## Accessibility and Clarity

### Code Readability
- Use consistent indentation (4 spaces for Python, 2 for YAML)
- Limit line length to 80-100 characters
- Use blank lines to separate logical sections
- Include whitespace around operators

### Educational Value
- Include comments explaining key concepts
- Show common mistakes and how to avoid them
- Provide context for why certain approaches are used
- Include references to related concepts in the book

## Version Control

### Dependencies
- Specify required package versions
- Include virtual environment or container specifications
- Show dependency installation commands
- Document any system-specific requirements

### Compatibility
- Test examples against specified ROS 2 versions
- Note any version-specific features or limitations
- Include migration notes when applicable
- Provide alternatives for different configurations

## Maintenance Standards

### Review Process
1. Technical expert validation of correctness
2. Test execution in target environment
3. Code style and documentation review
4. Cross-reference with book content

### Update Schedule
- Review all code examples when ROS 2 releases new versions
- Update examples when best practices change
- Verify examples continue to work with new dependencies
- Document any deprecated approaches or APIs

## Common Patterns

### ROS 2 Node Template
```python
import rclpy
from rclpy.node import Node

class [NodeName](Node):
    def __init__(self):
        super().__init__('[node_name]')
        # Initialize publishers, subscribers, services, etc.

    def [callback_method](self, msg):
        # Process message
        pass

def main(args=None):
    rclpy.init(args=args)
    node = [NodeName]()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Launch File Template
```python
from launch import LaunchDescription
from launch_ros.actions import Node

def generate_launch_description():
    return LaunchDescription([
        Node(
            package='my_package',
            executable='my_node',
            name='my_node',
            parameters=[
                {'param_name': 'param_value'}
            ],
            remappings=[
                ('original_topic', 'new_topic')
            ]
        )
    ])
```

These standards ensure all code examples in the book are consistent, educational, and technically accurate.