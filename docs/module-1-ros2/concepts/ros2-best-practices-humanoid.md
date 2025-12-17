# ROS 2 Best Practices for Humanoid Robot Systems

## Introduction

Developing humanoid robot systems using ROS 2 requires adherence to specific best practices that ensure safety, reliability, and maintainability. Unlike simpler robotic systems, humanoid robots operate in human environments, require real-time performance, and must handle complex multi-modal interactions. This section outlines essential best practices for creating robust humanoid robot systems with ROS 2.

## Safety-Critical Development Practices

### 1. Safety-First Architecture

Humanoid robots must prioritize safety in all design decisions:

#### Emergency Stop Implementation
```python
import rclpy
from rclpy.node import Node
from std_msgs.msg import Bool
from builtin_interfaces.msg import Time

class SafetyManager(Node):
    def __init__(self):
        super().__init__('safety_manager')

        # Emergency stop publisher
        self.emergency_stop_pub = self.create_publisher(
            Bool,
            '/emergency_stop',
            1  # Minimal history for immediate effect
        )

        # Safety monitoring timer
        self.safety_timer = self.create_timer(
            0.01,  # 100Hz safety checks
            self.safety_check
        )

        # Safety-critical parameter
        self.declare_parameter('max_joint_velocity', 2.0)
        self.max_velocity = self.get_parameter('max_joint_velocity').value

    def safety_check(self):
        """Perform safety checks at high frequency"""
        # Check for dangerous conditions
        if self.detect_dangerous_condition():
            self.emergency_stop()

    def detect_dangerous_condition(self):
        """Detect potentially dangerous conditions"""
        # Implement safety checks here
        return False  # Placeholder

    def emergency_stop(self):
        """Immediate emergency stop procedure"""
        stop_msg = Bool()
        stop_msg.data = True
        self.emergency_stop_pub.publish(stop_msg)
        self.get_logger().error('EMERGENCY STOP ACTIVATED')
```

#### Safety State Machine
```python
from enum import Enum

class SafetyState(Enum):
    OPERATIONAL = 1
    WARNING = 2
    EMERGENCY_STOP = 3
    SHUTDOWN = 4

class SafetyStateMachine(Node):
    def __init__(self):
        super().__init__('safety_state_machine')
        self.current_state = SafetyState.OPERATIONAL

    def transition_to(self, new_state):
        """Safely transition between safety states"""
        old_state = self.current_state
        self.current_state = new_state

        if new_state == SafetyState.EMERGENCY_STOP:
            self.execute_emergency_procedures()
        elif new_state == SafetyState.WARNING:
            self.execute_warning_procedures()

        self.get_logger().info(f'Safety state transition: {old_state} -> {new_state}')
```

### 2. Fail-Safe Mechanisms

#### Graceful Degradation
```python
class FailSafeController(Node):
    def __init__(self):
        super().__init__('failsafe_controller')

        # Backup control publishers
        self.backup_control_pub = self.create_publisher(
            JointTrajectory,
            '/backup_joint_trajectory',
            1
        )

        # Health monitoring
        self.health_timer = self.create_timer(1.0, self.check_health)
        self.node_health = {}  # Track other node health

    def check_health(self):
        """Monitor system health and activate backups if needed"""
        critical_nodes = ['motion_controller', 'balance_controller']

        for node_name in critical_nodes:
            if not self.is_node_healthy(node_name):
                self.activate_backup_system(node_name)

    def is_node_healthy(self, node_name):
        """Check if a node is responsive"""
        # Implementation to check node status
        return True  # Placeholder

    def activate_backup_system(self, failed_node):
        """Activate backup systems when primary fails"""
        self.get_logger().warn(f'Activating backup for {failed_node}')
        # Implement backup activation logic
```

## Real-Time and Performance Best Practices

### 1. Timing and Synchronization

#### Multi-Rate Control Architecture
```python
class MultiRateController(Node):
    def __init__(self):
        super().__init__('multi_rate_controller')

        # Different control rates for different functions
        self.high_freq_timer = self.create_timer(0.005, self.high_freq_control)   # 200Hz - Joint control
        self.med_freq_timer = self.create_timer(0.02, self.med_freq_control)      # 50Hz - Balance
        self.low_freq_timer = self.create_timer(0.1, self.low_freq_control)       # 10Hz - Planning

    def high_freq_control(self):
        """High-frequency control (joint position, velocity)"""
        # Critical real-time control
        pass

    def med_freq_control(self):
        """Medium-frequency control (balance, stability)"""
        # Balance and stability control
        pass

    def low_freq_control(self):
        """Low-frequency control (planning, high-level decisions)"""
        # Planning and decision making
        pass
```

#### Time Synchronization
```python
from builtin_interfaces.msg import Time

class TimeSyncNode(Node):
    def __init__(self):
        super().__init__('time_sync_node')

        # Subscribe to system time source
        self.time_sub = self.create_subscription(
            Time,
            '/system_time',
            self.time_callback,
            10
        )

        self.system_offset = 0  # Time offset from system clock

    def time_callback(self, msg):
        """Handle system time updates"""
        current_ros_time = self.get_clock().now()
        system_time = Time(msg.sec, msg.nanosec)

        # Calculate time offset for synchronization
        self.system_offset = current_ros_time.nanoseconds - system_time.sec * 1e9 - system_time.nanosec
```

### 2. Resource Management

#### Memory and CPU Monitoring
```python
import psutil
import threading

class ResourceManager(Node):
    def __init__(self):
        super().__init__('resource_manager')

        self.resource_timer = self.create_timer(5.0, self.check_resources)
        self.cpu_threshold = 85.0  # Percentage
        self.memory_threshold = 80.0  # Percentage

    def check_resources(self):
        """Monitor system resources"""
        cpu_percent = psutil.cpu_percent(interval=1)
        memory_percent = psutil.virtual_memory().percent

        if cpu_percent > self.cpu_threshold:
            self.get_logger().warn(f'High CPU usage: {cpu_percent}%')

        if memory_percent > self.memory_threshold:
            self.get_logger().warn(f'High memory usage: {memory_percent}%')

        # Implement resource management strategies
        if cpu_percent > 95.0:
            self.reduce_computation_load()

    def reduce_computation_load(self):
        """Reduce computational load when resources are constrained"""
        # Lower processing frequency, disable non-critical features
        pass
```

## Communication Best Practices

### 1. Quality of Service (QoS) Configuration

#### Appropriate QoS for Different Data Types
```python
from rclpy.qos import QoSProfile, ReliabilityPolicy, DurabilityPolicy, HistoryPolicy

class QoSConfiguredNode(Node):
    def __init__(self):
        super().__init__('qos_configured_node')

        # Safety-critical data - reliable, immediate
        self.safety_pub = self.create_publisher(
            Bool,
            '/safety_status',
            QoSProfile(
                depth=1,
                reliability=ReliabilityPolicy.RELIABLE,
                durability=DurabilityPolicy.VOLATILE,
                history=HistoryPolicy.KEEP_LAST
            )
        )

        # High-frequency sensor data - best effort, limited history
        self.sensor_pub = self.create_publisher(
            JointState,
            '/joint_states',
            QoSProfile(
                depth=5,
                reliability=ReliabilityPolicy.BEST_EFFORT,
                durability=DurabilityPolicy.VOLATILE,
                history=HistoryPolicy.KEEP_LAST
            )
        )

        # Configuration data - reliable, persistent
        self.config_pub = self.create_publisher(
            String,
            '/robot_config',
            QoSProfile(
                depth=1,
                reliability=ReliabilityPolicy.RELIABLE,
                durability=DurabilityPolicy.TRANSIENT_LOCAL,
                history=HistoryPolicy.KEEP_LAST
            )
        )
```

### 2. Message Design and Optimization

#### Efficient Message Structures
```python
# Instead of sending large arrays frequently, consider delta updates
class EfficientMessageNode(Node):
    def __init__(self):
        super().__init__('efficient_message_node')
        self.previous_joint_positions = None

    def send_joint_positions(self, current_positions):
        """Send only changed joint positions to reduce bandwidth"""
        if self.previous_joint_positions is None:
            # Send full state initially
            self.full_state_pub.publish(current_positions)
        else:
            # Send only changes
            changes = self.calculate_deltas(current_positions, self.previous_joint_positions)
            if changes:
                self.delta_pub.publish(changes)

        self.previous_joint_positions = current_positions

    def calculate_deltas(self, current, previous):
        """Calculate significant changes between states"""
        # Implementation to find meaningful changes
        return None  # Placeholder
```

## Humanoid-Specific Best Practices

### 1. Balance and Stability

#### Center of Mass Management
```python
class BalanceManager(Node):
    def __init__(self):
        super().__init__('balance_manager')

        # Subscribe to IMU and joint state data
        self.imu_sub = self.create_subscription(
            Imu, '/imu/data', self.imu_callback, 10
        )
        self.joint_sub = self.create_subscription(
            JointState, '/joint_states', self.joint_callback, 10
        )

        # Balance control publisher
        self.balance_pub = self.create_publisher(
            Twist, '/balance_control', 10
        )

        # Balance parameters
        self.balance_threshold = 0.1  # Radians
        self.com_height_threshold = 0.8  # Meters

    def calculate_balance_metrics(self):
        """Calculate center of mass and balance metrics"""
        # Implementation to calculate CoM position and stability
        pass

    def maintain_balance(self):
        """Generate balance control commands"""
        # Implementation for balance control
        pass
```

### 2. Human-Robot Interaction

#### Social Interaction Protocols
```python
class SocialInteractionManager(Node):
    def __init__(self):
        super().__init__('social_interaction_manager')

        # Interaction state management
        self.interaction_state = 'idle'
        self.current_interaction_target = None

        # Human tracking
        self.human_tracker = self.create_subscription(
            PersonArray, '/detected_persons', self.human_callback, 10
        )

        # Interaction commands
        self.interaction_pub = self.create_publisher(
            InteractionCommand, '/interaction_command', 10
        )

    def human_callback(self, msg):
        """Handle detected humans"""
        if msg.persons:
            closest_person = min(msg.persons, key=lambda p: self.calculate_distance(p))
            self.evaluate_interaction_opportunity(closest_person)

    def evaluate_interaction_opportunity(self, person):
        """Evaluate if and how to interact with detected person"""
        # Check distance, orientation, attention
        if self.is_appropriate_interaction_distance(person):
            self.initiate_interaction(person)
```

## Testing and Validation

### 1. Simulation-Based Testing

#### Gazebo Integration Best Practices
```python
class SimulationTestNode(Node):
    def __init__(self):
        super().__init__('simulation_test_node')

        # Simulation-specific parameters
        self.declare_parameter('use_simulation', True)
        self.use_simulation = self.get_parameter('use_simulation').value

        if self.use_simulation:
            # Additional simulation interfaces
            self.sim_control_pub = self.create_publisher(
                String, '/gazebo/command', 10
            )
```

### 2. Hardware-in-the-Loop Testing

#### Safe Testing Procedures
```python
class SafeTestManager(Node):
    def __init__(self):
        super().__init__('safe_test_manager')

        # Test mode parameter
        self.declare_parameter('test_mode', False)
        self.test_mode = self.get_parameter('test_mode').value

        # Safety limits in test mode
        self.velocity_limit_factor = 0.5 if self.test_mode else 1.0
        self.force_limit_factor = 0.3 if self.test_mode else 1.0
```

## Error Handling and Recovery

### 1. Comprehensive Error Handling

#### Structured Error Recovery
```python
class ErrorHandlingNode(Node):
    def __init__(self):
        super().__init__('error_handling_node')

        # Error recovery manager
        self.error_recovery_timer = self.create_timer(1.0, self.check_for_recovery)
        self.active_errors = []

    def safe_execute(self, func, *args, **kwargs):
        """Safely execute function with error handling"""
        try:
            return func(*args, **kwargs)
        except Exception as e:
            self.handle_error(func.__name__, str(e))
            self.attempt_recovery(func.__name__)
            return None

    def handle_error(self, function_name, error_message):
        """Handle and log errors"""
        error_info = {
            'function': function_name,
            'error': error_message,
            'timestamp': self.get_clock().now().nanoseconds
        }
        self.active_errors.append(error_info)
        self.get_logger().error(f'Error in {function_name}: {error_message}')

    def attempt_recovery(self, error_source):
        """Attempt to recover from errors"""
        # Implement recovery strategies based on error type
        pass
```

### 2. Logging and Diagnostics

#### Comprehensive Logging
```python
from rcl_interfaces.msg import Log
import json

class DiagnosticLogger(Node):
    def __init__(self):
        super().__init__('diagnostic_logger')

        # Diagnostic publisher
        self.diag_pub = self.create_publisher(
            DiagnosticArray, '/diagnostics', 10
        )

        # Performance monitoring
        self.performance_timer = self.create_timer(1.0, self.publish_diagnostics)

    def publish_diagnostics(self):
        """Publish comprehensive system diagnostics"""
        diag_array = DiagnosticArray()
        diag_array.header.stamp = self.get_clock().now().to_msg()

        # Add various diagnostic statuses
        diag_array.status.append(self.get_hardware_status())
        diag_array.status.append(self.get_software_status())
        diag_array.status.append(self.get_communication_status())

        self.diag_pub.publish(diag_array)
```

## Performance Optimization

### 1. Computational Efficiency

#### Efficient Data Processing
```python
import numpy as np
from scipy import ndimage

class EfficientProcessingNode(Node):
    def __init__(self):
        super().__init__('efficient_processing_node')

        # Use efficient data structures
        self.joint_data_buffer = np.zeros(32)  # Fixed-size numpy array

    def process_sensor_data(self, raw_data):
        """Efficiently process sensor data using numpy"""
        # Convert to numpy array for efficient processing
        data_array = np.array(raw_data)

        # Use vectorized operations instead of loops
        filtered_data = self.apply_filter_vectorized(data_array)

        return filtered_data.tolist()
```

### 2. Memory Management

#### Memory-Efficient Message Handling
```python
class MemoryEfficientNode(Node):
    def __init__(self):
        super().__init__('memory_efficient_node')

        # Pre-allocate message objects to avoid frequent allocation
        self.reusable_msg = JointState()
        self.msg_buffer = []  # Reusable buffer

    def process_joint_states(self, msg):
        """Process joint states efficiently"""
        # Reuse message object instead of creating new ones
        self.reusable_msg.header = msg.header
        self.reusable_msg.name = msg.name
        self.reusable_msg.position = msg.position
        self.reusable_msg.velocity = msg.velocity
        self.reusable_msg.effort = msg.effort

        # Process the reusable message
        self.analyze_joint_states(self.reusable_msg)
```

## Configuration Management

### 1. Parameter Handling

#### Robust Parameter Management
```python
class ConfigurableHumanoidNode(Node):
    def __init__(self):
        super().__init__('configurable_humanoid_node')

        # Declare parameters with validation
        self.declare_parameter('control_mode', 'position',
                              parameter_descriptor=ParameterDescriptor(
                                  type=ParameterType.PARAMETER_STRING,
                                  description='Control mode: position, velocity, or effort',
                                  additional_constraints='Valid values: position, velocity, effort'
                              ))

        # Set up parameter change callbacks
        self.add_on_set_parameters_callback(self.parameter_callback)

    def parameter_callback(self, params):
        """Handle parameter changes with validation"""
        result = SetParametersResult()

        for param in params:
            if param.name == 'control_mode':
                if param.value not in ['position', 'velocity', 'effort']:
                    result.successful = False
                    result.reason = f'Invalid control mode: {param.value}'
                    return result

        result.successful = True
        return result
```

These best practices form the foundation for developing safe, reliable, and maintainable humanoid robot systems using ROS 2. Following these guidelines helps ensure that your humanoid robot can operate safely in human environments while maintaining the performance and reliability required for complex robotic applications.