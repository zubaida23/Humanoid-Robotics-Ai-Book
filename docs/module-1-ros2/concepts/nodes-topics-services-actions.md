# Nodes, Topics, Services, and Actions with Humanoid Examples

## Introduction

In ROS 2, the four primary communication mechanisms - nodes, topics, services, and actions - form the foundation of robot communication. Understanding how these work together is crucial for designing effective humanoid robot systems. Each mechanism serves different purposes and has specific use cases that make sense for different aspects of humanoid robot operation.

## Nodes: The Building Blocks

### What Are Nodes?

A **Node** in ROS 2 is a process that performs computation. In humanoid robots, nodes represent different functional units that work together to achieve complex behaviors. Each node can contain publishers, subscribers, services, and other communication interfaces.

### Humanoid Robot Node Examples

Here are examples of nodes you might find in a humanoid robot system:

#### Sensor Processing Nodes
- `camera_node`: Processes visual data from cameras
- `imu_node`: Handles inertial measurement unit data
- `lidar_node`: Processes LiDAR sensor readings
- `joint_state_publisher`: Publishes current joint positions

#### Control Nodes
- `joint_trajectory_controller`: Controls robot joint movements
- `head_controller`: Manages head movement and gaze
- `walking_controller`: Handles bipedal locomotion
- `arm_controller`: Manages arm and hand movements

#### High-Level Function Nodes
- `perception_node`: Processes sensor data to detect objects/people
- `planning_node`: Creates action plans based on goals
- `dialogue_node`: Handles natural language processing
- `behavior_tree_node`: Coordinates complex behaviors

### Node Implementation Example

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState
from trajectory_msgs.msg import JointTrajectory

class WalkingController(Node):
    def __init__(self):
        super().__init__('walking_controller')

        # Publisher for joint trajectories
        self.trajectory_pub = self.create_publisher(
            JointTrajectory,
            '/joint_trajectory',
            10
        )

        # Subscriber for joint states
        self.joint_sub = self.create_subscription(
            JointState,
            '/joint_states',
            self.joint_state_callback,
            10
        )

        # Timer for walking cycle
        self.timer = self.create_timer(0.1, self.walk_cycle)

    def joint_state_callback(self, msg):
        # Process joint state updates
        self.get_logger().info(f'Joint positions updated: {len(msg.position)} joints')

    def walk_cycle(self):
        # Generate walking trajectory
        trajectory_msg = JointTrajectory()
        # Implementation for walking gait
        self.trajectory_pub.publish(trajectory_msg)

def main(args=None):
    rclpy.init(args=args)
    walking_controller = WalkingController()
    rclpy.spin(walking_controller)
    walking_controller.destroy_node()
    rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Topics: Continuous Data Flow

### What Are Topics?

**Topics** implement a publish-subscribe communication pattern where data flows continuously from publishers to subscribers. This is ideal for sensor data, robot state information, and other continuous streams.

### Humanoid Robot Topic Examples

#### Sensor Data Topics
- `/camera/image_raw`: Raw camera images for vision processing
- `/imu/data`: Inertial measurement data for balance control
- `/joint_states`: Current positions, velocities, and efforts of all joints
- `/tf` and `/tf_static`: Transform data for spatial relationships

#### Control Command Topics
- `/joint_trajectory`: Trajectory commands for joint movements
- `/cmd_vel`: Velocity commands for base movement
- `/head_controller/commands`: Head positioning commands
- `/gaze_target`: Target position for gaze control

### Topic Communication Pattern

The topic pattern is characterized by:
- **Asynchronous**: Publishers and subscribers don't need to be synchronized
- **Many-to-many**: Multiple publishers can send to multiple subscribers
- **Continuous**: Data flows continuously while both nodes are active
- **Best-effort or reliable**: QoS settings determine delivery guarantees

### Topic Example: Joint State Management

For a humanoid robot, the joint state topic is crucial:

```python
# Publisher side - joint_state_publisher
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState
import math

class JointStatePublisher(Node):
    def __init__(self):
        super().__init__('joint_state_publisher')
        self.publisher = self.create_publisher(JointState, '/joint_states', 10)
        self.timer = self.create_timer(0.05, self.publish_joint_states)  # 20Hz
        self.time = 0.0

    def publish_joint_states(self):
        msg = JointState()
        msg.name = [
            'left_hip_joint', 'left_knee_joint', 'left_ankle_joint',
            'right_hip_joint', 'right_knee_joint', 'right_ankle_joint',
            'left_shoulder_joint', 'left_elbow_joint', 'left_wrist_joint'
            # ... more joints
        ]

        # Simulate joint positions (in real robot, read from encoders)
        positions = []
        for i, _ in enumerate(msg.name):
            pos = math.sin(self.time + i) * 0.2  # Example oscillating motion
            positions.append(pos)

        msg.position = positions
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.header.frame_id = 'base_link'

        self.publisher.publish(msg)
        self.time += 0.05

# Subscriber side - balance controller
class BalanceController(Node):
    def __init__(self):
        super().__init__('balance_controller')
        self.subscription = self.create_subscription(
            JointState,
            '/joint_states',
            self.joint_state_callback,
            10
        )

    def joint_state_callback(self, msg):
        # Process joint states for balance control
        left_ankle_pos = msg.position[msg.name.index('left_ankle_joint')]
        right_ankle_pos = msg.position[msg.name.index('right_ankle_joint')]

        # Implement balance control logic based on joint positions
        if abs(left_ankle_pos - right_ankle_pos) > 0.1:
            self.get_logger().warn('Potential balance issue detected')
```

## Services: Request-Response Communication

### What Are Services?

**Services** implement a request-response pattern where a client sends a request and receives a response. This is ideal for discrete operations that have a clear beginning and end.

### Humanoid Robot Service Examples

#### Configuration Services
- `/set_robot_mode`: Change robot operational mode (standby, active, emergency)
- `/load_configuration`: Load different robot configurations
- `/calibrate_sensors`: Calibrate various sensors

#### Control Services
- `/execute_behavior`: Execute a specific behavior (wave, bow, etc.)
- `/set_pose`: Move to a specific pose
- `/grasp_object`: Execute grasping sequence for a specific object

#### Diagnostic Services
- `/run_self_test`: Execute comprehensive self-diagnostic
- `/check_battery`: Get battery status and health
- `/reset_emergency`: Reset emergency stop conditions

### Service Example: Behavior Execution

```python
# Service definition (in srv/ExecuteBehavior.srv)
# string behavior_name
# ---
# bool success
# string message

# Service server
from rclpy.node import Node
from rclpy.action import ActionServer
from your_robot_msgs.srv import ExecuteBehavior

class BehaviorManager(Node):
    def __init__(self):
        super().__init__('behavior_manager')
        self.srv = self.create_service(
            ExecuteBehavior,
            'execute_behavior',
            self.execute_behavior_callback
        )

    def execute_behavior_callback(self, request, response):
        behavior_name = request.behavior_name
        self.get_logger().info(f'Executing behavior: {behavior_name}')

        try:
            if behavior_name == 'wave':
                self.execute_wave_behavior()
            elif behavior_name == 'bow':
                self.execute_bow_behavior()
            elif behavior_name == 'greet':
                self.execute_greet_behavior()
            else:
                response.success = False
                response.message = f'Unknown behavior: {behavior_name}'
                return response

            response.success = True
            response.message = f'Behavior {behavior_name} completed successfully'
        except Exception as e:
            response.success = False
            response.message = f'Behavior execution failed: {str(e)}'

        return response

# Service client
class BehaviorClient(Node):
    def __init__(self):
        super().__init__('behavior_client')
        self.cli = self.create_client(ExecuteBehavior, 'execute_behavior')
        while not self.cli.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Service not available, waiting again...')

    def send_request(self, behavior_name):
        request = ExecuteBehavior.Request()
        request.behavior_name = behavior_name
        self.future = self.cli.call_async(request)
        return self.future
```

## Actions: Long-Running Tasks with Feedback

### What Are Actions?

**Actions** are designed for long-running tasks that provide feedback during execution and return a result. They're perfect for complex humanoid robot behaviors that take time and need to report progress.

### Humanoid Robot Action Examples

#### Navigation Actions
- `navigate_to_pose`: Navigate to a specific location with progress feedback
- `explore_area`: Explore an unknown area with periodic updates

#### Manipulation Actions
- `pick_and_place`: Pick up an object and place it elsewhere
- `assemble_object`: Assemble a multi-part object with step-by-step feedback

#### Complex Behaviors
- `dance_sequence`: Execute a sequence of dance moves
- `guided_tour`: Lead humans through a facility with progress updates

### Action Example: Navigation with Feedback

```python
# Action definition (in action/NavigateToPose.action)
# geometry_msgs/Pose target_pose
# ---
# bool success
# string message
# ---
# float32 distance_remaining
# float32 progress_percentage

from rclpy.action import ActionServer, GoalResponse, CancelResponse
from rclpy.callback_groups import ReentrantCallbackGroup
from your_robot_msgs.action import NavigateToPose

class NavigationServer(Node):
    def __init__(self):
        super().__init__('navigation_server')
        self._action_server = ActionServer(
            self,
            NavigateToPose,
            'navigate_to_pose',
            execute_callback=self.execute_callback,
            goal_callback=self.goal_callback,
            cancel_callback=self.cancel_callback,
            callback_group=ReentrantCallbackGroup()
        )

    def goal_callback(self, goal_request):
        # Accept or reject a goal
        return GoalResponse.ACCEPT

    def cancel_callback(self, goal_handle):
        # Accept or reject a cancel request
        return CancelResponse.ACCEPT

    async def execute_callback(self, goal_handle):
        self.get_logger().info('Executing navigation goal...')

        target_pose = goal_request.target_pose
        feedback_msg = NavigateToPose.Feedback()
        result = NavigateToPose.Result()

        # Simulate navigation progress
        for i in range(100):
            if goal_handle.is_cancel_requested:
                goal_handle.canceled()
                result.success = False
                result.message = 'Goal canceled'
                return result

            # Calculate distance remaining (simplified)
            distance_remaining = 10.0 - (i * 0.1)  # Simplified calculation
            progress = float(i)

            # Publish feedback
            feedback_msg.distance_remaining = distance_remaining
            feedback_msg.progress_percentage = progress
            goal_handle.publish_feedback(feedback_msg)

            # Simulate navigation step
            await asyncio.sleep(0.1)

        # Navigation completed
        goal_handle.succeed()
        result.success = True
        result.message = 'Navigation completed successfully'
        return result
```

## Integration in Humanoid Robot Systems

### Communication Architecture

In a humanoid robot, these communication patterns work together:

1. **Topics** handle continuous sensor data and state information
2. **Services** handle discrete configuration and control commands
3. **Actions** handle complex behaviors that take time to complete
4. **Nodes** encapsulate different functional units that use these patterns

### Example Integration Scenario

Consider a humanoid robot performing a "fetch" task:

1. **Perception Node** publishes object locations via topics
2. **Planning Node** receives locations and plans navigation path
3. **Navigation Action** executes the movement to the object
4. **Manipulation Action** handles picking up the object
5. **Navigation Action** returns to the user
6. **Manipulation Action** delivers the object

This coordinated approach allows complex tasks to be broken down into manageable components while maintaining clear communication between them.

## Best Practices for Humanoid Robots

### Topic Design
- Use appropriate QoS settings for different data types
- Design message types that are efficient for the communication frequency
- Consider bandwidth limitations for wireless communication

### Service Design
- Keep service calls fast and deterministic
- Use services for operations with clear success/failure outcomes
- Implement proper error handling and timeouts

### Action Design
- Use actions for operations that take significant time
- Provide meaningful feedback during execution
- Handle cancellation requests gracefully

### Node Design
- Keep nodes focused on single responsibilities
- Use lifecycle nodes for complex initialization
- Implement proper error handling and recovery

Understanding and properly implementing these communication patterns is essential for creating responsive, reliable humanoid robot systems using ROS 2.