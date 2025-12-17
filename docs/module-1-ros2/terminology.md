# Terminology and Definitions: Module 1 - The Robotic Nervous System (ROS 2)

This document provides consistent terminology and definitions for Module 1, ensuring clarity and precision throughout the ROS 2 content.

## A

**Action**: A ROS 2 construct that provides asynchronous request-result communication with feedback, suitable for long-running tasks like navigation or manipulation.

**Architecture**: The structural design of a ROS 2 system, including nodes, communication patterns, and middleware components.

## B

**Build System**: The process and tools (like colcon) used to compile and build ROS 2 packages and their dependencies.

## C

**Communication Pattern**: The method by which ROS 2 nodes exchange information, including topics (publish-subscribe), services (request-response), and actions (goal-feedback-result).

**Compute Graph**: The network of ROS 2 nodes and their connections that represents the flow of data and control in a robot system.

## D

**Distributed System**: A system where components located on different networked computers communicate and coordinate their actions by passing messages.

**Domain ID**: A numerical identifier that separates ROS 2 networks, allowing multiple independent ROS graphs to coexist on the same network.

## E

**Executor**: A ROS 2 component that runs callbacks for nodes, managing the execution of multiple nodes within a single process.

## F

**Future**: A programming construct used in ROS 2 for handling asynchronous operations, particularly service and action calls.

## G

**Graph**: The complete set of ROS 2 nodes and their communication relationships visualized as a network of connected components.

## H

**Humanoid Robot**: A robot with a human-like body structure, typically having a head, torso, two arms, and two legs.

## I

**Interface**: The standardized definition of messages, services, or actions that allow different ROS 2 packages to communicate.

**Intra-process Communication**: Communication optimization in ROS 2 that allows nodes in the same process to share data without serialization.

## J

**Joint**: A connection between two links in a robot that allows relative motion between them.

**Joint State**: A message type that contains information about the position, velocity, and effort of robot joints.

## L

**Launch File**: A Python script that defines how to start and configure multiple ROS 2 nodes simultaneously.

**Lifecycle Node**: A ROS 2 node that follows a defined state machine for initialization, activation, and cleanup.

**Link**: A rigid component of a robot's physical structure in URDF, with defined inertial and visual properties.

## M

**Middleware**: Software that provides common services and capabilities to applications beyond what's offered by the operating system, specifically RMW (ROS Middleware) in ROS 2.

**Message**: A data structure used to exchange information between ROS 2 nodes through topics, services, or actions.

## N

**Node**: A process that performs computation in ROS 2, which can publish to topics, subscribe to topics, provide services, or send actions.

**Node Name**: A unique identifier for a node within a ROS 2 graph, used for identification and debugging.

## P

**Package**: A reusable software module in ROS 2 that contains libraries, nodes, and other resources.

**Parameter**: A configuration value that can be set at runtime for ROS 2 nodes to customize their behavior.

**Publisher**: A node that sends messages to a topic in the publish-subscribe communication pattern.

## Q

**QoS (Quality of Service)**: A set of policies that define how messages are delivered in terms of reliability, durability, and other characteristics.

## R

**RMW (ROS Middleware)**: The abstraction layer that allows ROS 2 to work with different underlying communication middleware (like Fast DDS, Cyclone DDS).

**Robot Operating System (ROS)**: A flexible framework for writing robot software, with ROS 2 being the second generation.

**ROS 2**: The second generation of Robot Operating System with improved architecture for real-time systems, security, and multi-robot systems.

**ROS Graph**: The network of nodes and their communication connections in a ROS system.

## S

**Service**: A ROS 2 communication pattern that provides synchronous request-response interaction between nodes.

**Subscriber**: A node that receives messages from a topic in the publish-subscribe communication pattern.

**System Architecture**: The overall design of how ROS 2 components work together to form a complete robot system.

## T

**Topic**: A named bus over which ROS 2 nodes exchange messages using the publish-subscribe pattern.

## U

**URDF (Unified Robot Description Format)**: An XML format for representing robot models, including links, joints, and their properties.

## V

**Visualization**: The process of displaying robot data and system state in graphical form, often using tools like RViz.

## W

**Workspace**: A directory containing ROS 2 packages that are built and managed together.

## X

**Xacro**: An XML macro language that extends URDF with features like variables, math expressions, and macro definitions.

## Z

**Zero-Copy**: A communication mechanism in ROS 2 that avoids copying data between processes when possible, improving performance.

---

## Acronyms and Abbreviations

- **DDS**: Data Distribution Service - the underlying communication standard used by many ROS 2 implementations
- **RMW**: ROS Middleware - the abstraction layer between ROS 2 and the underlying communication middleware
- **QoS**: Quality of Service - policies that define message delivery characteristics
- **URDF**: Unified Robot Description Format - XML format for robot models
- **API**: Application Programming Interface - the set of functions and protocols for building software applications
- **XML**: eXtensible Markup Language - used in URDF files
- **YAML**: YAML Ain't Markup Language - used for configuration files in ROS 2

## Usage Guidelines

### Consistent Capitalization
- ROS 2: Always capitalize as "ROS 2", not "ros2" or "Ros2"
- Node names: Use lowercase with underscores (e.g., "robot_controller")
- Package names: Use lowercase with underscores (e.g., "my_robot_pkg")

### Technical Precision
- Use "node" instead of "process" when referring to ROS 2 components
- Use "topic" instead of "channel" or "bus" when referring to publish-subscribe communication
- Use "service" specifically for request-response communication, not for general node functionality

### Contextual Usage
- When describing concepts, use the full term before introducing abbreviations
- Maintain consistency in terminology across all module content
- Refer to the glossary when in doubt about proper terminology

## Version Control
This terminology document should be updated when:
- New ROS 2 features are introduced in the curriculum
- Terminology changes in the official ROS 2 documentation
- Learner feedback indicates terminology confusion
- New modules require additional technical terms

## Cross-Reference
This terminology is aligned with:
- The main glossary document for the book
- Module-specific technical content
- Official ROS 2 documentation standards
- Industry-standard robotics terminology