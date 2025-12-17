# VLA Tutorials: Implementing Vision-Language-Action Systems

## Overview

This section provides hands-on tutorials for implementing Vision-Language-Action (VLA) systems on humanoid robots. These tutorials build upon the concepts learned in the previous section and provide practical implementation examples using ROS 2, NVIDIA Isaac, and modern AI frameworks.

## Tutorial 1: Setting Up Voice Input Pipeline

### Prerequisites

Before starting this tutorial, ensure you have:
- A working ROS 2 Humble installation
- Microphone connected to your robot or development system
- Python 3.8+ with required packages installed

### Installing Required Packages

```bash
# Install speech recognition packages
pip3 install openai-whisper
pip3 install speechrecognition
pip3 install pyaudio
pip3 install transformers
pip3 install torch

# Install ROS 2 audio packages
sudo apt update
sudo apt install ros-humble-audio-common
sudo apt install ros-humble-sound-play
```

### Creating the Voice Input Node

Create a new ROS 2 package for voice processing:

```bash
cd ~/humanoid_ws/src
ros2 pkg create --build-type ament_python voice_processor
cd voice_processor
```

Create the main voice processing node:

```python
# voice_processor/voice_processor/voice_input_node.py
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from sensor_msgs.msg import AudioData
import pyaudio
import numpy as np
import threading
import queue
import time

class VoiceInputNode(Node):
    """
    Voice input node for humanoid robot VLA system
    """
    def __init__(self):
        super().__init__('voice_input_node')

        # Publishers
        self.transcript_pub = self.create_publisher(String, 'voice_transcript', 10)

        # Audio parameters
        self.rate = 16000  # Sample rate
        self.chunk = 1024  # Buffer size
        self.format = pyaudio.paInt16
        self.channels = 1
        self.record_seconds = 5  # Max recording time

        # Voice activity detection parameters
        self.energy_threshold = 500  # Minimum energy to consider as speech
        self.silence_duration = 1.0  # Seconds of silence to stop recording

        # Audio processing
        self.audio_queue = queue.Queue()
        self.is_recording = False
        self.recording_thread = None

        # Timer for continuous listening
        self.listen_timer = self.create_timer(0.1, self.check_for_speech)

        # Initialize PyAudio
        self.audio = pyaudio.PyAudio()

        self.get_logger().info('Voice input node initialized')

    def check_for_speech(self):
        """
        Check for voice activity and start recording if detected
        """
        # This is a simplified example - in practice, use more sophisticated VAD
        if not self.is_recording:
            # Start recording thread if voice activity is detected
            # (This would use actual voice activity detection)
            pass

    def start_recording(self):
        """
        Start audio recording in a separate thread
        """
        if self.is_recording:
            return

        self.is_recording = True
        self.recording_thread = threading.Thread(target=self.record_audio)
        self.recording_thread.start()

    def record_audio(self):
        """
        Record audio from microphone
        """
        try:
            # Open audio stream
            stream = self.audio.open(
                format=self.format,
                channels=self.channels,
                rate=self.rate,
                input=True,
                frames_per_buffer=self.chunk
            )

            frames = []
            silence_frames = 0
            max_silence_frames = int(self.silence_duration * self.rate / self.chunk)

            self.get_logger().info('Recording started...')

            for i in range(0, int(self.rate / self.chunk * self.record_seconds)):
                data = stream.read(self.chunk)
                frames.append(data)

                # Simple energy-based voice activity detection
                audio_data = np.frombuffer(data, dtype=np.int16)
                energy = np.mean(np.abs(audio_data))

                if energy < self.energy_threshold:
                    silence_frames += 1
                else:
                    silence_frames = 0  # Reset silence counter

                # Stop recording if sufficient silence detected
                if silence_frames > max_silence_frames:
                    self.get_logger().info(f'Stopping recording after {silence_frames} silent frames')
                    break

            stream.stop_stream()
            stream.close()

            # Convert recorded frames to audio data message
            audio_bytes = b''.join(frames)
            audio_msg = AudioData()
            audio_msg.data = audio_bytes

            # Process the audio (in a real system, this would send to ASR)
            transcript = self.process_audio(audio_msg)

            if transcript:
                # Publish transcript
                transcript_msg = String()
                transcript_msg.data = transcript
                self.transcript_pub.publish(transcript_msg)

                self.get_logger().info(f'Transcript: {transcript}')

        except Exception as e:
            self.get_logger().error(f'Error recording audio: {e}')

        finally:
            self.is_recording = False

    def process_audio(self, audio_msg):
        """
        Process audio data and return transcript
        This is a placeholder - in practice, this would use Whisper or similar
        """
        # In a real implementation, this would:
        # 1. Convert audio_msg.data to appropriate format for ASR
        # 2. Call Whisper or another ASR model
        # 3. Return the transcript

        # For this example, we'll return a dummy transcript
        return "dummy command for testing"

    def destroy_node(self):
        """
        Clean up audio resources
        """
        self.audio.terminate()
        super().destroy_node()

def main(args=None):
    rclpy.init(args=args)
    voice_input_node = VoiceInputNode()

    try:
        rclpy.spin(voice_input_node)
    except KeyboardInterrupt:
        voice_input_node.get_logger().info('Shutting down voice input node...')
    finally:
        voice_input_node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Creating the Whisper Integration

Now let's create a more sophisticated node that integrates with Whisper:

```python
# voice_processor/voice_processor/whisper_processor.py
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Bool
from sensor_msgs.msg import AudioData
import whisper
import torch
import numpy as np
import io
import wave
from threading import Lock

class WhisperProcessorNode(Node):
    """
    Whisper-based speech recognition for humanoid robot
    """
    def __init__(self):
        super().__init__('whisper_processor')

        # Publishers and subscribers
        self.transcript_pub = self.create_publisher(String, 'whisper_transcript', 10)
        self.is_processing_pub = self.create_publisher(Bool, 'whisper_processing_status', 10)
        self.audio_sub = self.create_subscription(
            AudioData, 'audio_input', self.audio_callback, 10
        )

        # Parameters
        self.declare_parameter('whisper_model', 'base')
        self.declare_parameter('language', 'en')
        self.declare_parameter('enable_punctuality', True)

        model_name = self.get_parameter('whisper_model').value
        self.language = self.get_parameter('language').value
        self.enable_punctuality = self.get_parameter('enable_punctuality').value

        # Load Whisper model
        self.get_logger().info(f'Loading Whisper model: {model_name}')
        self.model = whisper.load_model(model_name)
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.model = self.model.to(self.device)

        # Processing state
        self.processing_lock = Lock()
        self.is_processing = False

        self.get_logger().info('Whisper processor initialized')

    def audio_callback(self, msg):
        """
        Process incoming audio data
        """
        if self.is_processing:
            self.get_logger().warn('Dropping audio - still processing previous input')
            return

        with self.processing_lock:
            self.is_processing = True

        # Publish processing status
        status_msg = Bool()
        status_msg.data = True
        self.is_processing_pub.publish(status_msg)

        # Process audio in separate thread to avoid blocking
        import threading
        thread = threading.Thread(target=self.process_audio_thread, args=(msg,))
        thread.start()

    def process_audio_thread(self, audio_msg):
        """
        Process audio in separate thread
        """
        try:
            # Convert audio data to numpy array
            audio_np = np.frombuffer(audio_msg.data, dtype=np.int16).astype(np.float32)
            audio_np /= 32768.0  # Normalize to [-1, 1]

            # Run Whisper transcription
            result = self.model.transcribe(
                audio_np,
                language=self.language,
                without_timestamps=True
            )

            transcript = result["text"].strip()

            if transcript:
                # Publish transcript
                transcript_msg = String()
                transcript_msg.data = transcript
                self.transcript_pub.publish(transcript_msg)

                self.get_logger().info(f'Whisper transcript: {transcript}')

        except Exception as e:
            self.get_logger().error(f'Error processing audio with Whisper: {e}')

        finally:
            # Update processing status
            with self.processing_lock:
                self.is_processing = False

            status_msg = Bool()
            status_msg.data = False
            self.is_processing_pub.publish(status_msg)

def main(args=None):
    rclpy.init(args=args)
    whisper_node = WhisperProcessorNode()

    try:
        rclpy.spin(whisper_node)
    except KeyboardInterrupt:
        whisper_node.get_logger().info('Shutting down Whisper processor...')
    finally:
        whisper_node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Creating the Package Setup

Create the package configuration files:

```python
# voice_processor/setup.py
from setuptools import find_packages, setup

package_name = 'voice_processor'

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
    description='Voice processing package for humanoid robot VLA system',
    license='Apache-2.0',
    tests_require=['pytest'],
    entry_points={
        'console_scripts': [
            'voice_input_node = voice_processor.voice_input_node:main',
            'whisper_processor = voice_processor.whisper_processor:main',
        ],
    },
)
```

```xml
<!-- voice_processor/package.xml -->
<?xml version="1.0"?>
<?xml-model href="http://download.ros.org/schema/package_format3.xsd" schematypens="http://www.w3.org/2001/XMLSchema"?>
<package format="3">
  <name>voice_processor</name>
  <version>0.0.0</version>
  <description>Voice processing package for humanoid robot VLA system</description>
  <maintainer email="your.email@example.com">Your Name</maintainer>
  <license>Apache-2.0</license>

  <test_depend>ament_copyright</test_depend>
  <test_depend>ament_flake8</test_depend>
  <test_depend>ament_pep257</test_depend>
  <test_depend>python3-pytest</test_depend>

  <export>
    <build_type>ament_python</build_type>
  </export>
</package>
```

## Tutorial 2: LLM Integration for Command Interpretation

### Creating the Language Understanding Node

```python
# language_processor/launch/language_understanding_launch.py
from launch import LaunchDescription
from launch_ros.actions import Node

def generate_launch_description():
    return LaunchDescription([
        Node(
            package='language_processor',
            executable='language_understanding_node',
            name='language_understanding_node',
            parameters=[
                {'model_name': 'gpt-3.5-turbo'},
                {'temperature': 0.1},
                {'max_tokens': 500}
            ],
            output='screen'
        )
    ])
```

```python
# language_processor/language_processor/language_understanding_node.py
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from std_msgs.msg import String
from geometry_msgs.msg import PoseStamped
import json
import openai
from typing import Dict, List, Optional
import time

class LanguageUnderstandingNode(Node):
    """
    Language understanding node using LLMs for command interpretation
    """
    def __init__(self):
        super().__init__('language_understanding_node')

        # Publishers and subscribers
        self.command_sub = self.create_subscription(
            String, 'voice_transcript', self.command_callback, 10
        )
        self.interpretation_pub = self.create_publisher(String, 'command_interpretation', 10)

        # Parameters
        self.declare_parameter('openai_api_key', '')
        self.declare_parameter('model_name', 'gpt-3.5-turbo')
        self.declare_parameter('temperature', 0.1)
        self.declare_parameter('max_tokens', 500)

        # Get API key
        api_key = self.get_parameter('openai_api_key').value
        if not api_key:
            self.get_logger().warn('OpenAI API key not set - using mock responses')
            self.use_mock = True
        else:
            openai.api_key = api_key
            self.use_mock = False

        self.model_name = self.get_parameter('model_name').value
        self.temperature = self.get_parameter('temperature').value
        self.max_tokens = self.get_parameter('max_tokens').value

        # Robot context (would be populated from other nodes)
        self.robot_context = {
            "capabilities": [
                "navigation",
                "object manipulation",
                "human interaction",
                "environment monitoring"
            ],
            "current_location": "starting_position",
            "battery_level": 0.85,
            "available_objects": []
        }

        self.get_logger().info('Language understanding node initialized')

    def command_callback(self, msg):
        """
        Process incoming voice command
        """
        command = msg.data
        self.get_logger().info(f'Received command: {command}')

        if self.use_mock:
            interpretation = self.mock_interpret_command(command)
        else:
            interpretation = self.interpret_command(command)

        if interpretation:
            # Publish interpretation
            interpretation_msg = String()
            interpretation_msg.data = json.dumps(interpretation)
            self.interpretation_pub.publish(interpretation_msg)

            self.get_logger().info(f'Command interpretation: {interpretation}')

    def interpret_command(self, command: str) -> Optional[Dict]:
        """
        Use LLM to interpret command in robot context
        """
        try:
            prompt = f"""
            Interpret this humanoid robot command: "{command}"

            Robot capabilities: {self.robot_context['capabilities']}
            Current location: {self.robot_context['current_location']}
            Available objects: {self.robot_context['available_objects']}

            Respond in JSON format with:
            {{
                "action_type": "navigation|manipulation|interaction|information",
                "action": "specific action to perform",
                "parameters": {{"key": "value"}},
                "dependencies": ["list of prerequisites"],
                "safety_checks": ["required safety validations"],
                "confidence": 0.0-1.0
            }}
            """

            response = openai.ChatCompletion.create(
                model=self.model_name,
                messages=[{"role": "user", "content": prompt}],
                temperature=self.temperature,
                max_tokens=self.max_tokens
            )

            # Parse the response
            content = response.choices[0].message.content.strip()

            # Extract JSON from response (in case it's wrapped in markdown)
            if '```json' in content:
                content = content.split('```json')[1].split('```')[0].strip()
            elif '```' in content:
                content = content.split('```')[1].split('```')[0].strip()

            interpretation = json.loads(content)
            return interpretation

        except Exception as e:
            self.get_logger().error(f'Error interpreting command with LLM: {e}')
            return None

    def mock_interpret_command(self, command: str) -> Dict:
        """
        Mock interpretation for testing without API
        """
        command_lower = command.lower()

        if 'go to' in command_lower or 'navigate' in command_lower:
            return {
                "action_type": "navigation",
                "action": "navigate_to_location",
                "parameters": {"location": "kitchen"},
                "dependencies": [],
                "safety_checks": ["obstacle_free_path"],
                "confidence": 0.9
            }
        elif 'pick up' in command_lower or 'grasp' in command_lower:
            return {
                "action_type": "manipulation",
                "action": "grasp_object",
                "parameters": {"object": "red cup"},
                "dependencies": ["object_detection"],
                "safety_checks": ["reachable", "safe_grasp"],
                "confidence": 0.8
            }
        elif 'wave' in command_lower or 'hello' in command_lower:
            return {
                "action_type": "interaction",
                "action": "wave_to_person",
                "parameters": {},
                "dependencies": ["person_detection"],
                "safety_checks": ["safe_motion"],
                "confidence": 0.95
            }
        else:
            return {
                "action_type": "information",
                "action": "unknown_command",
                "parameters": {"command": command},
                "dependencies": [],
                "safety_checks": [],
                "confidence": 0.3
            }

def main(args=None):
    rclpy.init(args=args)
    language_node = LanguageUnderstandingNode()

    try:
        rclpy.spin(language_node)
    except KeyboardInterrupt:
        language_node.get_logger().info('Shutting down language understanding node...')
    finally:
        language_node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Tutorial 3: Action Planning and Execution

### Creating the Action Planner Node

```python
# action_planner/action_planner/action_planner_node.py
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Bool
from geometry_msgs.msg import PoseStamped
from nav2_msgs.action import NavigateToPose
from rclpy.action import ActionClient
import json
from typing import Dict, List, Any
import time

class ActionPlannerNode(Node):
    """
    Action planning node that converts interpretations to executable action graphs
    """
    def __init__(self):
        super().__init__('action_planner_node')

        # Publishers and subscribers
        self.interpretation_sub = self.create_subscription(
            String, 'command_interpretation', self.interpretation_callback, 10
        )
        self.execution_status_pub = self.create_publisher(Bool, 'action_execution_status', 10)

        # Action clients
        self.nav_client = ActionClient(self, NavigateToPose, 'navigate_to_pose')

        # Execution state
        self.current_action_graph = None
        self.execution_in_progress = False

        self.get_logger().info('Action planner node initialized')

    def interpretation_callback(self, msg):
        """
        Process command interpretation and create action plan
        """
        try:
            interpretation = json.loads(msg.data)
            self.get_logger().info(f'Received interpretation: {interpretation}')

            # Create action graph from interpretation
            action_graph = self.create_action_graph(interpretation)

            if action_graph:
                self.execute_action_graph(action_graph)

        except json.JSONDecodeError as e:
            self.get_logger().error(f'Error decoding interpretation JSON: {e}')
        except Exception as e:
            self.get_logger().error(f'Error processing interpretation: {e}')

    def create_action_graph(self, interpretation: Dict) -> List[Dict]:
        """
        Create executable action graph from interpretation
        """
        action_graph = []

        action_type = interpretation.get('action_type', '')
        action = interpretation.get('action', '')
        parameters = interpretation.get('parameters', {})

        if action_type == 'navigation':
            if action == 'navigate_to_location':
                location = parameters.get('location', '')
                action_node = {
                    'action_type': 'navigation',
                    'action': 'NavigateToPose',
                    'parameters': self.get_location_pose(location),
                    'dependencies': interpretation.get('dependencies', []),
                    'safety_checks': interpretation.get('safety_checks', [])
                }
                action_graph.append(action_node)

        elif action_type == 'manipulation':
            if action == 'grasp_object':
                # This would involve multiple actions: detect, approach, grasp
                action_graph.extend([
                    {
                        'action_type': 'perception',
                        'action': 'DetectObject',
                        'parameters': {'object_name': parameters.get('object', '')},
                        'dependencies': [],
                        'safety_checks': []
                    },
                    {
                        'action_type': 'navigation',
                        'action': 'ApproachObject',
                        'parameters': {'object_pose': 'from_detection'},
                        'dependencies': ['DetectObject'],
                        'safety_checks': ['collision_free_path']
                    },
                    {
                        'action_type': 'manipulation',
                        'action': 'GraspObject',
                        'parameters': {'object_pose': 'from_approach'},
                        'dependencies': ['ApproachObject'],
                        'safety_checks': ['reachable', 'safe_grasp']
                    }
                ])

        elif action_type == 'interaction':
            if action == 'wave_to_person':
                action_graph.extend([
                    {
                        'action_type': 'perception',
                        'action': 'DetectPerson',
                        'parameters': {},
                        'dependencies': [],
                        'safety_checks': []
                    },
                    {
                        'action_type': 'motion',
                        'action': 'WaveMotion',
                        'parameters': {'person_pose': 'from_detection'},
                        'dependencies': ['DetectPerson'],
                        'safety_checks': ['safe_motion']
                    }
                ])

        return action_graph

    def get_location_pose(self, location_name: str) -> Dict:
        """
        Get predefined pose for location (in practice, this would come from a map)
        """
        # Predefined locations for demonstration
        locations = {
            'kitchen': {
                'position': {'x': 2.0, 'y': 1.0, 'z': 0.0},
                'orientation': {'x': 0.0, 'y': 0.0, 'z': 0.0, 'w': 1.0}
            },
            'living_room': {
                'position': {'x': -1.0, 'y': 0.5, 'z': 0.0},
                'orientation': {'x': 0.0, 'y': 0.0, 'z': 0.707, 'w': 0.707}
            },
            'bedroom': {
                'position': {'x': 0.0, 'y': -2.0, 'z': 0.0},
                'orientation': {'x': 0.0, 'y': 0.0, 'z': 1.0, 'w': 0.0}
            }
        }

        return locations.get(location_name, locations['kitchen'])  # Default to kitchen

    def execute_action_graph(self, action_graph: List[Dict]):
        """
        Execute the action graph sequentially
        """
        if self.execution_in_progress:
            self.get_logger().warn('Action execution in progress, skipping new command')
            return

        self.execution_in_progress = True
        self.current_action_graph = action_graph

        self.get_logger().info(f'Executing action graph with {len(action_graph)} actions')

        # Execute actions sequentially
        for i, action_node in enumerate(action_graph):
            self.get_logger().info(f'Executing action {i+1}/{len(action_graph)}: {action_node["action"]}')

            success = self.execute_single_action(action_node)
            if not success:
                self.get_logger().error(f'Action {action_node["action"]} failed, stopping execution')
                break

        self.execution_in_progress = False
        self.current_action_graph = None

        # Publish execution completion
        status_msg = Bool()
        status_msg.data = False
        self.execution_status_pub.publish(status_msg)

        self.get_logger().info('Action graph execution completed')

    def execute_single_action(self, action_node: Dict) -> bool:
        """
        Execute a single action node
        """
        action_type = action_node['action_type']
        action_name = action_node['action']
        parameters = action_node['parameters']

        # Perform safety checks
        if not self.perform_safety_checks(action_node['safety_checks']):
            self.get_logger().error(f'Safety checks failed for action {action_name}')
            return False

        # Execute action based on type
        if action_type == 'navigation' and action_name == 'NavigateToPose':
            return self.execute_navigation_action(parameters)
        elif action_type == 'perception':
            return self.execute_perception_action(action_name, parameters)
        elif action_type == 'motion':
            return self.execute_motion_action(action_name, parameters)
        else:
            self.get_logger().warn(f'Unknown action type/name: {action_type}/{action_name}')
            return False

    def execute_navigation_action(self, parameters: Dict) -> bool:
        """
        Execute navigation action using Nav2
        """
        try:
            # Wait for action server
            self.nav_client.wait_for_server()

            # Create goal
            goal_msg = NavigateToPose.Goal()
            goal_msg.pose.header.frame_id = 'map'
            goal_msg.pose.header.stamp = self.get_clock().now().to_msg()

            # Set pose from parameters
            pos = parameters['position']
            orient = parameters['orientation']

            goal_msg.pose.pose.position.x = pos['x']
            goal_msg.pose.pose.position.y = pos['y']
            goal_msg.pose.pose.position.z = pos['z']

            goal_msg.pose.pose.orientation.x = orient['x']
            goal_msg.pose.pose.orientation.y = orient['y']
            goal_msg.pose.pose.orientation.z = orient['z']
            goal_msg.pose.pose.orientation.w = orient['w']

            # Send goal
            future = self.nav_client.send_goal_async(goal_msg)
            rclpy.spin_until_future_complete(self, future)

            goal_handle = future.result()
            if not goal_handle.accepted:
                self.get_logger().error('Navigation goal rejected')
                return False

            # Get result
            result_future = goal_handle.get_result_async()
            rclpy.spin_until_future_complete(self, result_future)

            result = result_future.result().result
            self.get_logger().info(f'Navigation completed with result: {result}')
            return True

        except Exception as e:
            self.get_logger().error(f'Navigation execution failed: {e}')
            return False

    def execute_perception_action(self, action_name: str, parameters: Dict) -> bool:
        """
        Execute perception action (placeholder)
        """
        self.get_logger().info(f'Executing perception action: {action_name}')
        # In a real implementation, this would call perception services
        time.sleep(1)  # Simulate processing time
        return True

    def execute_motion_action(self, action_name: str, parameters: Dict) -> bool:
        """
        Execute motion action (placeholder)
        """
        self.get_logger().info(f'Executing motion action: {action_name}')
        # In a real implementation, this would call motion planning services
        time.sleep(1)  # Simulate processing time
        return True

    def perform_safety_checks(self, safety_checks: List[str]) -> bool:
        """
        Perform safety checks before executing action
        """
        for check in safety_checks:
            if check == 'collision_free_path':
                # Check if path is collision-free (placeholder)
                pass
            elif check == 'reachable':
                # Check if target is reachable (placeholder)
                pass
            elif check == 'safe_motion':
                # Check if motion is safe (placeholder)
                pass
            elif check == 'safe_grasp':
                # Check if grasp is safe (placeholder)
                pass
            # Add more safety checks as needed

        return True  # Placeholder - in reality, check results

def main(args=None):
    rclpy.init(args=args)
    planner_node = ActionPlannerNode()

    try:
        rclpy.spin(planner_node)
    except KeyboardInterrupt:
        planner_node.get_logger().info('Shutting down action planner node...')
    finally:
        planner_node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

## Tutorial 4: Complete VLA System Integration

### Creating the Main VLA Coordinator Node

```python
# vla_system/vla_system/vla_coordinator.py
#!/usr/bin/env python3

import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Bool
from sensor_msgs.msg import AudioData
from geometry_msgs.msg import PoseStamped
from nav2_msgs.action import NavigateToPose
from rclpy.action import ActionClient
import json
import threading
import time
from typing import Dict, List, Optional

class VLACoordinatorNode(Node):
    """
    Main coordinator for the Vision-Language-Action system
    """
    def __init__(self):
        super().__init__('vla_coordinator')

        # Publishers
        self.status_pub = self.create_publisher(String, 'vla_system_status', 10)
        self.response_pub = self.create_publisher(String, 'vla_response', 10)

        # Subscribers
        self.voice_sub = self.create_subscription(
            String, 'voice_transcript', self.voice_callback, 10
        )
        self.interpretation_sub = self.create_subscription(
            String, 'command_interpretation', self.interpretation_callback, 10
        )
        self.execution_status_sub = self.create_subscription(
            Bool, 'action_execution_status', self.execution_status_callback, 10
        )

        # System state
        self.system_state = 'idle'  # idle, listening, processing, executing, error
        self.current_command = ''
        self.current_interpretation = None
        self.execution_complete = False

        # State management timer
        self.state_timer = self.create_timer(0.1, self.update_system_state)

        # Safety timeout
        self.last_activity_time = time.time()
        self.safety_timeout = 30.0  # seconds

        self.get_logger().info('VLA Coordinator initialized')

    def voice_callback(self, msg):
        """
        Handle voice transcript input
        """
        self.current_command = msg.data
        self.system_state = 'processing'
        self.last_activity_time = time.time()

        self.get_logger().info(f'Received voice command: {self.current_command}')

        # Publish system status
        status_msg = String()
        status_msg.data = f'processing_command: {self.current_command}'
        self.status_pub.publish(status_msg)

    def interpretation_callback(self, msg):
        """
        Handle command interpretation
        """
        try:
            self.current_interpretation = json.loads(msg.data)
            self.system_state = 'executing'
            self.last_activity_time = time.time()

            self.get_logger().info(f'Received interpretation: {self.current_interpretation}')

            # Publish system status
            status_msg = String()
            status_msg.data = f'executing_action: {self.current_interpretation.get("action", "unknown")}'
            self.status_pub.publish(status_msg)

        except json.JSONDecodeError as e:
            self.get_logger().error(f'Error decoding interpretation: {e}')

    def execution_status_callback(self, msg):
        """
        Handle action execution status
        """
        if not msg.data:  # Execution completed (data is False)
            self.execution_complete = True
            self.system_state = 'idle'
            self.last_activity_time = time.time()

            # Publish completion response
            response_msg = String()
            response_msg.data = 'Command completed successfully'
            self.response_pub.publish(response_msg)

            self.get_logger().info('Action execution completed')

    def update_system_state(self):
        """
        Update system state and perform safety checks
        """
        current_time = time.time()

        # Check for timeouts
        if current_time - self.last_activity_time > self.safety_timeout:
            if self.system_state != 'idle':
                self.get_logger().warn('Safety timeout - returning to idle state')
                self.system_state = 'idle'
                self.current_command = ''
                self.current_interpretation = None
                self.execution_complete = True

        # Publish current status
        status_msg = String()
        status_msg.data = f'state: {self.system_state}'
        self.status_pub.publish(status_msg)

        # Log state changes periodically
        if current_time % 5 < 0.1:  # Log every 5 seconds
            self.get_logger().info(f'VLA System State: {self.system_state}')

    def get_system_status(self) -> Dict:
        """
        Get current system status
        """
        return {
            'state': self.system_state,
            'current_command': self.current_command,
            'interpretation': self.current_interpretation,
            'execution_complete': self.execution_complete,
            'last_activity': self.last_activity_time
        }

def main(args=None):
    rclpy.init(args=args)
    vla_node = VLACoordinatorNode()

    try:
        rclpy.spin(vla_node)
    except KeyboardInterrupt:
        vla_node.get_logger().info('Shutting down VLA coordinator...')
    finally:
        vla_node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Creating the Complete Launch File

```python
# vla_system/launch/vla_system_launch.py
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node

def generate_launch_description():
    # Launch arguments
    use_sim_time = LaunchConfiguration('use_sim_time')

    declare_use_sim_time_cmd = DeclareLaunchArgument(
        'use_sim_time',
        default_value='false',
        description='Use simulation (Gazebo) clock if true'
    )

    # VLA Coordinator Node
    vla_coordinator = Node(
        package='vla_system',
        executable='vla_coordinator',
        name='vla_coordinator',
        parameters=[{'use_sim_time': use_sim_time}],
        output='screen'
    )

    # Voice Processing Nodes
    voice_input = Node(
        package='voice_processor',
        executable='voice_input_node',
        name='voice_input_node',
        parameters=[{'use_sim_time': use_sim_time}],
        output='screen'
    )

    whisper_processor = Node(
        package='voice_processor',
        executable='whisper_processor',
        name='whisper_processor',
        parameters=[
            {'use_sim_time': use_sim_time},
            {'whisper_model': 'base'},
            {'language': 'en'}
        ],
        output='screen'
    )

    # Language Understanding Node
    language_understanding = Node(
        package='language_processor',
        executable='language_understanding_node',
        name='language_understanding_node',
        parameters=[
            {'use_sim_time': use_sim_time},
            {'model_name': 'gpt-3.5-turbo'},
            {'temperature': 0.1}
        ],
        output='screen'
    )

    # Action Planning Node
    action_planner = Node(
        package='action_planner',
        executable='action_planner_node',
        name='action_planner_node',
        parameters=[{'use_sim_time': use_sim_time}],
        output='screen'
    )

    return LaunchDescription([
        declare_use_sim_time_cmd,
        vla_coordinator,
        voice_input,
        whisper_processor,
        language_understanding,
        action_planner
    ])
```

This tutorial provides a comprehensive implementation of VLA (Vision-Language-Action) systems for humanoid robots, including voice processing, language understanding, action planning, and system coordination. The implementation follows ROS 2 best practices and can be extended with additional capabilities as needed.