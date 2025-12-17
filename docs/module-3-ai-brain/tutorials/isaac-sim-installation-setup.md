# Tutorial: Isaac Sim Installation and Setup for Humanoid Robotics

This tutorial guides you through installing and setting up NVIDIA Isaac Sim, a comprehensive simulation environment for AI-based robotics development, specifically configured for humanoid robot applications.

## Prerequisites

Before starting this tutorial, ensure you have:
- NVIDIA GPU with CUDA support (RTX 3080 or equivalent recommended)
- Ubuntu 20.04 or 22.04 LTS installed
- At least 32GB RAM and 20GB free disk space
- Internet connection for package downloads
- Basic familiarity with Linux command line

## Learning Objectives

By the end of this tutorial, you will be able to:
- Install NVIDIA Isaac Sim with proper system configuration
- Set up a basic simulation environment for humanoid robots
- Configure Isaac Sim for optimal performance
- Launch and navigate the Isaac Sim interface
- Create your first humanoid robot simulation scenario

## System Requirements Verification

### 1. Check NVIDIA GPU and Driver

First, verify that you have a compatible NVIDIA GPU and drivers installed:

```bash
# Check NVIDIA GPU status
nvidia-smi
```

You should see output showing your GPU information. If you get an error, you need to install NVIDIA drivers.

### 2. Check CUDA Installation

Verify that CUDA is properly installed:

```bash
# Check CUDA version
nvcc --version

# Check CUDA runtime
nvidia-ml-py3 --help 2>/dev/null || echo "nvidia-ml-py3 not available"
```

### 3. Install Required System Packages

Install necessary system packages:

```bash
sudo apt update
sudo apt install build-essential cmake git python3-dev python3-pip
sudo apt install libgl1-mesa-glx libglib2.0-0 libsm6 libxext6 libxrender-dev libgomp1
```

## Installing Isaac Sim

### 1. Download Isaac Sim

Visit the NVIDIA Developer website to download Isaac Sim:
- Go to https://developer.nvidia.com/isaac-sim
- Create an NVIDIA Developer account if you don't have one
- Download Isaac Sim for your platform (Ubuntu 20.04 or 22.04)

```bash
# Create directory for Isaac Sim
mkdir ~/nvidia-isaac-sim
cd ~/nvidia-isaac-sim

# Download Isaac Sim (replace with your actual download)
# This assumes you've downloaded the tar file to the current directory
tar -xzf isaac-sim-*.tar.gz
```

### 2. Install Isaac Sim Dependencies

Isaac Sim requires several dependencies. Install them:

```bash
# Navigate to Isaac Sim directory
cd ~/nvidia-isaac-sim/isaac-sim-2023.1.0  # Replace with your version

# Install Python dependencies
python3 -m pip install --upgrade pip
python3 -m pip install -e .
```

### 3. Set Up Environment Variables

Add Isaac Sim to your environment:

```bash
# Add to your .bashrc
echo 'export ISAACSIM_PATH="$HOME/nvidia-isaac-sim/isaac-sim-2023.1.0"' >> ~/.bashrc
echo 'export PYTHONPATH="$ISAACSIM_PATH/python:$PYTHONPATH"' >> ~/.bashrc
echo 'export LD_LIBRARY_PATH="$ISAACSIM_PATH/exts/omni.isaac.sim.python/exts_resources/lib:$LD_LIBRARY_PATH"' >> ~/.bashrc

# Source the environment
source ~/.bashrc
```

## Launching Isaac Sim

### 1. First Launch

Launch Isaac Sim for the first time:

```bash
cd ~/nvidia-isaac-sim/isaac-sim-2023.1.0
./isaac-sim.sh
```

### 2. Alternative Launch Method

If the above doesn't work, try using Python:

```bash
cd ~/nvidia-isaac-sim/isaac-sim-2023.1.0
python3 -m omni.isaac.kit
```

### 3. Initial Configuration

When Isaac Sim first launches:

1. You'll see the Omniverse Kit interface
2. Wait for extensions to load (this may take a minute)
3. The Isaac Sim extensions should auto-load
4. You'll see the Isaac Sim welcome screen

## Configuring Isaac Sim for Humanoid Robotics

### 1. Verify Isaac Sim Extensions

Check that Isaac Sim extensions are properly loaded:

```bash
# In Isaac Sim, press Ctrl+Shift+E to open Extension Manager
# Look for these key extensions:
# - omni.isaac.core
# - omni.isaac.utils
# - omni.isaac.range_sensor
# - omni.isaac.ros_bridge
# - omni.isaac.perception
```

### 2. Set Up Isaac Sim Preferences

Configure Isaac Sim for humanoid robot simulation:

1. Go to `Window` → `Preferences`
2. Under `Physics`, set:
   - Gravity: -9.81 m/s² in Z direction
   - Solver: TGS (Two Way Gauss Seidel)
   - Substeps: 8 (for humanoid stability)
   - Max Iterations: 25

3. Under `Renderer`, set:
   - Max FPS: 60 (adjust based on your GPU)
   - RT Reflections: Enabled
   - RT Refractions: Enabled
   - RT Lights: Enabled

## Creating Your First Humanoid Simulation

### 1. Load a Humanoid Robot

Open Isaac Sim and load a humanoid robot:

```python
# Example Python script to load a humanoid robot in Isaac Sim
import omni
from omni.isaac.core import World
from omni.isaac.core.utils.nucleus import get_assets_root_path
from omni.isaac.core.utils.stage import add_reference_to_stage
from omni.isaac.core.utils.prims import get_prim_at_path
import numpy as np

# Get world instance
world = World(stage_units_in_meters=1.0)

# Get assets root path
assets_root_path = get_assets_root_path()
print(f"Assets root path: {assets_root_path}")

# Add humanoid robot to the scene
humanoid_path = assets_root_path + "/Isaac/Robots/Humanoid/humanoid_instanceable.usd"
add_reference_to_stage(usd_path=humanoid_path, prim_path="/World/HumanoidRobot")

# Reset the world to load the robot
world.reset()
```

### 2. Create a Simple Humanoid Scene

Create a basic scene with a humanoid robot:

```python
# Complete script for setting up a humanoid scene
import omni
from omni.isaac.core import World
from omni.isaac.core.utils.nucleus import get_assets_root_path
from omni.isaac.core.utils.stage import add_reference_to_stage
from omni.isaac.core.utils.prims import set_targets
from omni.isaac.core.utils.rotations import euler_angles_to_quat
import carb

# Create world with 1 meter = 1 stage unit
world = World(stage_units_in_meters=1.0)

# Get assets root
assets_root_path = get_assets_root_path()

# Add ground plane
plane_path = assets_root_path + "/Isaac/Environments/Simple_Rooms/simple_room.usd"
add_reference_to_stage(usd_path=plane_path, prim_path="/World/LivingRoom")

# Add humanoid robot
humanoid_path = assets_root_path + "/Isaac/Robots/Humanoid/humanoid_instanceable.usd"
add_reference_to_stage(usd_path=humanoid_path, prim_path="/World/HumanoidRobot")

# Add lighting
from omni.isaac.core.utils.prims import create_prim
create_prim(
    prim_path="/World/Light",
    prim_type="DistantLight",
    position=np.array([0, 0, 5]),
    orientation=euler_angles_to_quat(np.array([0, 0, 0]))
)

print("Humanoid scene created successfully!")
```

### 3. Run the Simulation

```bash
# Save the above script as humanoid_setup.py
# Run it from Isaac Sim's scripting window or as a standalone script

# In Isaac Sim, go to Window → Script Editor
# Copy and paste the script, then run it
```

## Isaac Sim for ROS 2 Integration

### 1. Install Isaac ROS Bridge

Install the Isaac ROS bridge for connecting Isaac Sim with ROS 2:

```bash
# Install Isaac ROS bridge packages
sudo apt update
sudo apt install ros-humble-isaac-ros-bridge
sudo apt install ros-humble-isaac-ros-common
sudo apt install ros-humble-isaac-ros-utils
```

### 2. Create ROS 2 Bridge Script

Create a script to connect Isaac Sim with ROS 2:

```python
# File: isaac_sim_ros_bridge.py
import omni
from omni.isaac.core import World
from omni.isaac.core.utils.stage import add_reference_to_stage
from omni.isaac.core.utils.nucleus import get_assets_root_path
from omni.isaac.ros_bridge.scripts.ros_bridge_nodes import RigidBodyNode, JointStateNode
import carb

# Initialize ROS 2 within Isaac Sim
def setup_ros_bridge():
    # Get world instance
    world = World(stage_units_in_meters=1.0)

    # Add a simple robot
    assets_root_path = get_assets_root_path()
    robot_path = assets_root_path + "/Isaac/Robots/Carter/carter_instanceable.usd"
    add_reference_to_stage(usd_path=robot_path, prim_path="/World/Robot")

    # Initialize ROS 2 bridge
    # This is a simplified example - real implementation would include specific nodes

    print("ROS 2 bridge setup completed")

    # Run simulation
    world.reset()

    # This is where you would connect to ROS 2 topics
    # For example, to publish joint states, camera data, etc.

if __name__ == "__main__":
    setup_ros_bridge()
```

## Performance Optimization

### 1. Graphics Settings

For optimal humanoid robot simulation performance:

1. Go to `Window` → `Renderer Preferences`
2. Set rendering quality to balance between realism and performance
3. For training: Use lower quality settings
4. For visualization: Use higher quality settings

### 2. Physics Settings

Optimize physics for humanoid simulation:

```python
# Example of physics optimization for humanoid robots
def optimize_physics_for_humanoid():
    """Optimize physics settings for humanoid robot simulation."""

    # Get physics scene
    scene = get_physx_scene()

    # Set solver settings appropriate for humanoid joints
    scene.set_parameter("bounce_threshold_velocity", 0.1)  # Reduce bounce
    scene.set_parameter("friction_type", 1)  # Use patch friction for better stability
    scene.set_parameter("solver_type", 1)    # Use TGS solver for better stability

    # Set simulation parameters
    carb.settings.get_settings().set("/physics/timeStepsPerSecond", 200)  # 200 Hz
    carb.settings.get_settings().set("/physics/solverPositionIterations", 4)
    carb.settings.get_settings().set("/physics/solverVelocityIterations", 1)
```

## Troubleshooting Common Issues

### 1. GPU Memory Issues

If you encounter GPU memory issues:

```bash
# Check GPU memory usage
nvidia-smi

# Reduce Isaac Sim resolution
export RTX_GLOBAL_FRAME_MAX_WIDTH=1280
export RTX_GLOBAL_FRAME_MAX_HEIGHT=720

# Or reduce physics complexity
# Lower substeps in physics settings
```

### 2. Launch Issues

If Isaac Sim fails to launch:

```bash
# Check OpenGL support
glxinfo | grep "OpenGL renderer"

# Verify display settings
xrandr

# Try software rendering (slower) if hardware rendering fails
export __GL_SOFTWARE_FORCE=1
```

### 3. Asset Loading Issues

If assets don't load properly:

```bash
# Verify assets path
python3 -c "from omni.isaac.core.utils.nucleus import get_assets_root_path; print(get_assets_root_path())"

# Download assets manually if needed
# Use Isaac Sim's nucleus server to download missing assets
```

## Testing Your Installation

### 1. Run Sample Simulation

Test your installation with a sample simulation:

```bash
cd ~/nvidia-isaac-sim/isaac-sim-2023.1.0
./isaac-sim.sh --exec="omni.isaac.examples.simple_franka"

# Or for humanoid specific examples
./isaac-sim.sh --exec="omni.isaac.examples.humanoid"
```

### 2. Verify ROS 2 Connection

Test ROS 2 integration:

```bash
# In a separate terminal, check for Isaac Sim topics
source /opt/ros/humble/setup.bash
ros2 topic list | grep isaac

# Check for camera and sensor topics
ros2 topic echo /isaac_sim/.../camera/image  # Replace with actual topic
```

## Next Steps

Now that you have Isaac Sim installed and configured:

1. Complete the "Creating Your First Isaac Sim Scenario" tutorial
2. Learn about synthetic data generation for humanoid robots
3. Explore Isaac ROS integration for perception tasks
4. Set up your first humanoid robot training environment

## Learning Objectives Achieved

After completing this tutorial, you should be able to:
- Install Isaac Sim with proper system configuration
- Launch and configure Isaac Sim for humanoid robotics
- Create basic simulation environments
- Connect Isaac Sim with ROS 2 systems
- Optimize performance for humanoid robot simulation

**Difficulty**: Intermediate
**Estimated Time**: 60-90 minutes