# Tutorial: Setting Up Your ROS 2 Environment

This tutorial guides you through setting up your ROS 2 environment for humanoid robotics development.

## Prerequisites

Before starting this tutorial, ensure you have:
- Ubuntu 22.04 LTS installed (or Windows with WSL2)
- Basic familiarity with the Linux command line
- At least 32GB RAM and an NVIDIA RTX 3080 or equivalent GPU
- Internet connection for package downloads

## Installing ROS 2 Humble Hawksbill

### 1. Set up Locale
```bash
locale  # check for UTF-8
sudo locale-gen en_US.UTF-8
sudo update-locale LANG=en_US.UTF-8
```

### 2. Add ROS 2 Repository
```bash
sudo apt update && sudo apt install -y curl gnupg lsb-release
sudo curl -sSL https://raw.githubusercontent.com/ros/rosdistro/master/ros.key -o /usr/share/keyrings/ros-archive-keyring.gpg

echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/ros-archive-keyring.gpg] http://packages.ros.org/ros2/ubuntu $(source /etc/os-release && echo $UBUNTU_CODENAME) main" | sudo tee /etc/apt/sources.list.d/ros2.list > /dev/null

sudo apt update
```

### 3. Install ROS 2 Packages
```bash
sudo apt install ros-humble-desktop
sudo apt install python3-rosdep python3-rosinstall python3-rosinstall-generator python3-wstool build-essential
```

### 4. Initialize rosdep
```bash
sudo rosdep init
rosdep update
```

## Setting Up Your Workspace

### 1. Create Workspace Directory
```bash
mkdir -p ~/ros2_ws/src
cd ~/ros2_ws
```

### 2. Source ROS 2 Environment
```bash
source /opt/ros/humble/setup.bash
```

### 3. Build Workspace
```bash
colcon build
source install/setup.bash
```

### 4. Add to Bash Profile
```bash
echo "source /opt/ros/humble/setup.bash" >> ~/.bashrc
echo "source ~/ros2_ws/install/setup.bash" >> ~/.bashrc
```

## Verification

Test that ROS 2 is properly installed:

```bash
ros2 --version
```

You should see output similar to:
```
ros2 humble
```

## Creating Your First Package

### 1. Create a Package
```bash
cd ~/ros2_ws/src
ros2 pkg create --build-type ament_python my_robot_pkg --dependencies rclpy std_msgs
```

### 2. Verify Package Creation
```bash
cd ~/ros2_ws
colcon build --packages-select my_robot_pkg
source install/setup.bash
```

## Troubleshooting

### Common Issues

1. **Package not found**: Make sure you've sourced your workspace:
   ```bash
   source ~/ros2_ws/install/setup.bash
   ```

2. **Permission errors**: Ensure you have proper permissions for the workspace directory:
   ```bash
   sudo chown -R $USER:$USER ~/ros2_ws
   ```

3. **Network issues**: Check your internet connection and proxy settings if applicable.

## Next Steps

Now that your ROS 2 environment is set up, proceed to the next tutorial: "Creating Your First ROS 2 Node".

## Learning Objectives Achieved

After completing this tutorial, you should be able to:
- Install ROS 2 Humble Hawksbill on your system
- Set up a basic ROS 2 workspace
- Create and build a simple ROS 2 package
- Verify your ROS 2 installation is working correctly

**Difficulty**: Beginner
**Estimated Time**: 30-45 minutes