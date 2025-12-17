# Reinforcement Learning for Humanoid Robot Control

## Overview

Reinforcement Learning (RL) is a powerful machine learning paradigm that enables humanoid robots to learn complex control policies through interaction with their environment. Unlike traditional control methods that rely on predefined models and parameters, RL allows robots to learn optimal behaviors through trial and error, making it particularly valuable for humanoid robots that must navigate complex, dynamic environments and perform sophisticated motor tasks.

## Reinforcement Learning Fundamentals for Robotics

### Core RL Concepts

In the context of humanoid robotics, the RL framework consists of:

1. **Agent**: The humanoid robot itself
2. **Environment**: The physical or simulated world where the robot operates
3. **State**: The robot's current configuration (joint angles, velocities, sensor readings)
4. **Action**: Motor commands sent to the robot's joints
5. **Reward**: Feedback signal indicating the quality of the action taken
6. **Policy**: Strategy that maps states to actions

### RL vs. Traditional Control

```python
# Traditional control approach (PID controller)
class PIDController:
    def __init__(self, kp, ki, kd):
        self.kp = kp
        self.ki = ki
        self.kd = kd
        self.prev_error = 0
        self.integral = 0

    def compute_control(self, target, current):
        """Traditional PID control for joint position."""
        error = target - current
        self.integral += error
        derivative = error - self.prev_error

        output = (self.kp * error) + (self.ki * self.integral) + (self.kd * derivative)
        self.prev_error = error
        return output

# RL-based control approach
class RLController:
    def __init__(self):
        self.policy_network = self.build_policy_network()
        self.value_network = self.build_value_network()

    def compute_control(self, state):
        """RL-based control using learned policy."""
        action_probs = self.policy_network.predict(state)
        action = self.sample_action(action_probs)
        return action

    def sample_action(self, action_probs):
        """Sample action from probability distribution."""
        # Implementation for action sampling
        pass
```

## Types of RL Algorithms for Humanoid Control

### Deep Deterministic Policy Gradient (DDPG)

DDPG is particularly effective for continuous control tasks like humanoid locomotion:

```python
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
import random
from collections import deque

class DDPGAgent:
    def __init__(self, state_dim, action_dim, action_space, lr_actor=1e-4, lr_critic=1e-3):
        self.state_dim = state_dim
        self.action_dim = action_dim
        self.action_space = action_space

        # Actor and Critic networks
        self.actor = ActorNetwork(state_dim, action_dim, action_space)
        self.actor_target = ActorNetwork(state_dim, action_dim, action_space)
        self.critic = CriticNetwork(state_dim, action_dim)
        self.critic_target = CriticNetwork(state_dim, action_dim)

        # Optimizers
        self.actor_optimizer = optim.Adam(self.actor.parameters(), lr=lr_actor)
        self.critic_optimizer = optim.Adam(self.critic.parameters(), lr=lr_critic)

        # Replay buffer
        self.memory = deque(maxlen=1000000)

        # Noise for exploration
        self.noise = OUNoise(action_dim)

        # Update target networks
        self.update_target_networks(tau=1.0)

    def act(self, state, add_noise=True):
        """Select action using the current policy."""
        state = torch.FloatTensor(state).unsqueeze(0)
        action = self.actor(state).cpu().data.numpy().flatten()

        if add_noise:
            action += self.noise.sample()
            action = np.clip(action, -self.action_space, self.action_space)

        return action

    def remember(self, state, action, reward, next_state, done):
        """Store experience in replay buffer."""
        self.memory.append((state, action, reward, next_state, done))

    def replay(self, batch_size=64):
        """Train the agent using experiences from replay buffer."""
        if len(self.memory) < batch_size:
            return

        experiences = random.sample(self.memory, batch_size)
        states = torch.FloatTensor([e[0] for e in experiences])
        actions = torch.FloatTensor([e[1] for e in experiences])
        rewards = torch.FloatTensor([e[2] for e in experiences]).unsqueeze(1)
        next_states = torch.FloatTensor([e[3] for e in experiences])
        dones = torch.BoolTensor([e[4] for e in experiences]).unsqueeze(1)

        # Update Critic
        next_actions = self.actor_target(next_states)
        next_q_values = self.critic_target(next_states, next_actions)
        target_q_values = rewards + (0.99 * next_q_values * ~dones)

        current_q_values = self.critic(states, actions)
        critic_loss = nn.MSELoss()(current_q_values, target_q_values)

        self.critic_optimizer.zero_grad()
        critic_loss.backward()
        self.critic_optimizer.step()

        # Update Actor
        predicted_actions = self.actor(states)
        actor_loss = -self.critic(states, predicted_actions).mean()

        self.actor_optimizer.zero_grad()
        actor_loss.backward()
        self.actor_optimizer.step()

        # Update target networks
        self.update_target_networks()

    def update_target_networks(self, tau=1e-3):
        """Update target networks using soft updates."""
        for target_param, param in zip(self.actor_target.parameters(), self.actor.parameters()):
            target_param.data.copy_(tau * param.data + (1.0 - tau) * target_param.data)

        for target_param, param in zip(self.critic_target.parameters(), self.critic.parameters()):
            target_param.data.copy_(tau * param.data + (1.0 - tau) * target_param.data)

class ActorNetwork(nn.Module):
    def __init__(self, state_dim, action_dim, action_space):
        super(ActorNetwork, self).__init__()

        self.fc1 = nn.Linear(state_dim, 400)
        self.fc2 = nn.Linear(400, 300)
        self.fc3 = nn.Linear(300, action_dim)

        # Initialize weights
        nn.init.uniform_(self.fc3.weight, -3e-3, 3e-3)

        self.action_space = action_space
        self.register_buffer('action_scale', torch.tensor(action_space))
        self.register_buffer('action_bias', torch.zeros(action_dim))

    def forward(self, state):
        x = torch.relu(self.fc1(state))
        x = torch.relu(self.fc2(x))
        action = torch.tanh(self.fc3(x))
        return action * self.action_scale + self.action_bias

class CriticNetwork(nn.Module):
    def __init__(self, state_dim, action_dim):
        super(CriticNetwork, self).__init__()

        self.fc1 = nn.Linear(state_dim + action_dim, 400)
        self.fc2 = nn.Linear(400, 300)
        self.fc3 = nn.Linear(300, 1)

        # Initialize weights
        nn.init.uniform_(self.fc3.weight, -3e-3, 3e-3)

    def forward(self, state, action):
        x = torch.cat([state, action], dim=1)
        x = torch.relu(self.fc1(x))
        x = torch.relu(self.fc2(x))
        return self.fc3(x)

class OUNoise:
    def __init__(self, action_dim, mu=0.0, theta=0.15, sigma=0.2):
        self.action_dim = action_dim
        self.mu = mu
        self.theta = theta
        self.sigma = sigma
        self.reset()

    def reset(self):
        self.state = np.ones(self.action_dim) * self.mu

    def sample(self):
        dx = self.theta * (self.mu - self.state) + self.sigma * np.random.randn(self.action_dim)
        self.state += dx
        return self.state
```

### Soft Actor-Critic (SAC) for Humanoid Control

SAC provides better sample efficiency and stability:

```python
import torch
import torch.nn as nn
import torch.nn.functional as F
import numpy as np

class SACAgent:
    def __init__(self, state_dim, action_dim, action_space, lr=3e-4, alpha=0.2):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

        # Actor and Critics
        self.actor = GaussianPolicy(state_dim, action_dim, action_space).to(self.device)
        self.critic1 = QNetwork(state_dim, action_dim).to(self.device)
        self.critic2 = QNetwork(state_dim, action_dim).to(self.device)

        # Target networks
        self.critic1_target = QNetwork(state_dim, action_dim).to(self.device)
        self.critic2_target = QNetwork(state_dim, action_dim).to(self.device)

        # Copy parameters to target networks
        self.critic1_target.load_state_dict(self.critic1.state_dict())
        self.critic2_target.load_state_dict(self.critic2.state_dict())

        # Optimizers
        self.actor_optimizer = torch.optim.Adam(self.actor.parameters(), lr=lr)
        self.critic1_optimizer = torch.optim.Adam(self.critic1.parameters(), lr=lr)
        self.critic2_optimizer = torch.optim.Adam(self.critic2.parameters(), lr=lr)

        # Temperature parameter
        self.target_entropy = -torch.prod(torch.Tensor(action_space)).item()
        self.log_alpha = torch.zeros(1, requires_grad=True, device=self.device)
        self.alpha_optimizer = torch.optim.Adam([self.log_alpha], lr=lr)

        self.alpha = alpha

    def select_action(self, state, evaluate=False):
        """Select action using the policy."""
        state = torch.FloatTensor(state).to(self.device).unsqueeze(0)
        if evaluate:
            _, _, action = self.actor.sample(state)
        else:
            action, _, _ = self.actor.sample(state)
        return action.cpu().data.numpy().flatten()

    def update_parameters(self, memory, batch_size, updates):
        """Update the model parameters."""
        state_batch, action_batch, reward_batch, next_state_batch, mask_batch = memory.sample(batch_size=batch_size)

        state_batch = torch.FloatTensor(state_batch).to(self.device)
        next_state_batch = torch.FloatTensor(next_state_batch).to(self.device)
        action_batch = torch.FloatTensor(action_batch).to(self.device)
        reward_batch = torch.FloatTensor(reward_batch).unsqueeze(1).to(self.device)
        mask_batch = torch.FloatTensor(mask_batch).unsqueeze(1).to(self.device)

        with torch.no_grad():
            next_state_action, next_state_log_pi, _ = self.actor.sample(next_state_batch)
            qf1_next_target = self.critic1_target(next_state_batch, next_state_action)
            qf2_next_target = self.critic2_target(next_state_batch, next_state_action)
            min_qf_next_target = torch.min(qf1_next_target, qf2_next_target) - self.alpha * next_state_log_pi
            next_q_value = reward_batch + mask_batch * 0.99 * min_qf_next_target

        # Critic loss
        qf1 = self.critic1(state_batch, action_batch)
        qf2 = self.critic2(state_batch, action_batch)
        qf1_loss = F.mse_loss(qf1, next_q_value)
        qf2_loss = F.mse_loss(qf2, next_q_value)

        # Update critics
        self.critic1_optimizer.zero_grad()
        qf1_loss.backward()
        self.critic1_optimizer.step()

        self.critic2_optimizer.zero_grad()
        qf2_loss.backward()
        self.critic2_optimizer.step()

        # Actor loss
        pi, log_pi, _ = self.actor.sample(state_batch)
        qf1_pi = self.critic1(state_batch, pi)
        qf2_pi = self.critic2(state_batch, pi)
        min_qf_pi = torch.min(qf1_pi, qf2_pi)
        actor_loss = ((self.alpha * log_pi) - min_qf_pi).mean()

        # Update actor
        self.actor_optimizer.zero_grad()
        actor_loss.backward()
        self.actor_optimizer.step()

        # Update temperature
        alpha_loss = -(self.log_alpha * (log_pi + self.target_entropy).detach()).mean()
        self.alpha_optimizer.zero_grad()
        alpha_loss.backward()
        self.alpha_optimizer.step()
        self.alpha = self.log_alpha.exp()

        # Update target networks
        soft_update(self.critic1_target, self.critic1, 1e-2)
        soft_update(self.critic2_target, self.critic2, 1e-2)

class GaussianPolicy(nn.Module):
    def __init__(self, num_inputs, num_actions, action_space):
        super(GaussianPolicy, self).__init__()

        self.linear1 = nn.Linear(num_inputs, 256)
        self.linear2 = nn.Linear(256, 256)

        self.mean_linear = nn.Linear(256, num_actions)
        self.log_std_linear = nn.Linear(256, num_actions)

        self.apply(weights_init_)

        # Action scaling
        self.register_buffer('action_scale', torch.tensor(action_space))
        self.register_buffer('action_bias', torch.zeros(num_actions))

    def forward(self, state):
        x = F.relu(self.linear1(state))
        x = F.relu(self.linear2(x))
        mean = self.mean_linear(x)
        log_std = self.log_std_linear(x)
        log_std = torch.clamp(log_std, min=-20, max=2)
        return mean, log_std

    def sample(self, state):
        mean, log_std = self.forward(state)
        std = log_std.exp()

        normal = torch.distributions.Normal(mean, std)
        x_t = normal.rsample()  # for reparameterization trick
        y_t = torch.tanh(x_t)
        action = y_t * self.action_scale + self.action_bias

        log_prob = normal.log_prob(x_t)
        log_prob -= torch.log(self.action_scale * (1 - y_t.pow(2)) + 1e-6)
        log_prob = log_prob.sum(1, keepdim=True)

        mean = torch.tanh(mean) * self.action_scale + self.action_bias
        return action, log_prob, mean

class QNetwork(nn.Module):
    def __init__(self, num_inputs, num_actions):
        super(QNetwork, self).__init__()

        # Q1 architecture
        self.linear1 = nn.Linear(num_inputs + num_actions, 256)
        self.linear2 = nn.Linear(256, 256)
        self.linear3 = nn.Linear(256, 1)

        # Q2 architecture
        self.linear4 = nn.Linear(num_inputs + num_actions, 256)
        self.linear5 = nn.Linear(256, 256)
        self.linear6 = nn.Linear(256, 1)

        self.apply(weights_init_)

    def forward(self, state, action):
        xu = torch.cat([state, action], 1)

        x1 = F.relu(self.linear1(xu))
        x1 = F.relu(self.linear2(x1))
        x1 = self.linear3(x1)

        x2 = F.relu(self.linear4(xu))
        x2 = F.relu(self.linear5(x2))
        x2 = self.linear6(x2)

        return x1, x2

def weights_init_(m):
    if isinstance(m, nn.Linear):
        torch.nn.init.xavier_uniform_(m.weight, gain=1)
        torch.nn.init.constant_(m.bias, 0)
```

## Humanoid-Specific RL Applications

### Locomotion Control

```python
class HumanoidLocomotionRL:
    def __init__(self, robot_model):
        self.robot_model = robot_model
        self.terrain_height = 0.0
        self.target_velocity = 0.8  # m/s

    def get_state(self):
        """Get the current state of the humanoid robot."""
        # Joint positions, velocities, and accelerations
        joint_positions = self.robot_model.get_joint_positions()
        joint_velocities = self.robot_model.get_joint_velocities()
        joint_accelerations = self.robot_model.get_joint_accelerations()

        # Robot pose and velocity
        base_position = self.robot_model.get_base_position()
        base_orientation = self.robot_model.get_base_orientation()
        base_linear_velocity = self.robot_model.get_base_linear_velocity()
        base_angular_velocity = self.robot_model.get_base_angular_velocity()

        # IMU data
        imu_data = self.robot_model.get_imu_data()

        # Contact information
        contact_info = self.robot_model.get_contact_info()

        # Combine all state information
        state = np.concatenate([
            joint_positions,
            joint_velocities,
            joint_accelerations,
            base_position,
            base_orientation,
            base_linear_velocity,
            base_angular_velocity,
            imu_data,
            contact_info
        ])

        return state

    def compute_reward(self, state, action, next_state):
        """Compute reward for locomotion task."""
        # Forward velocity reward
        base_linear_velocity = next_state[22:25]  # Assuming linear velocity is in positions 22-24
        forward_velocity = base_linear_velocity[0]  # X-axis velocity

        forward_reward = forward_velocity

        # Energy efficiency penalty
        energy_penalty = np.sum(np.square(action)) * 0.001

        # Stability reward (keep torso upright)
        base_orientation = next_state[15:19]  # Assuming orientation is in positions 15-18
        upright_reward = self.calculate_upright_reward(base_orientation)

        # Smoothness penalty
        smoothness_penalty = self.calculate_smoothness_penalty(action)

        # Contact reward (penalize excessive contact forces)
        contact_penalty = self.calculate_contact_penalty()

        total_reward = forward_reward - energy_penalty + upright_reward - smoothness_penalty - contact_penalty

        return max(total_reward, -10.0)  # Clamp reward to prevent extreme values

    def calculate_upright_reward(self, orientation):
        """Reward for keeping the torso upright."""
        # Convert quaternion to rotation matrix and check z-axis alignment
        # Simplified implementation - in practice, use proper quaternion math
        z_axis = self.quaternion_to_z_axis(orientation)
        target_z = np.array([0, 0, 1])

        return np.dot(z_axis, target_z)

    def calculate_smoothness_penalty(self, action):
        """Penalize jerky or sudden movements."""
        return np.sum(np.abs(np.diff(action))) * 0.01

    def calculate_contact_penalty(self):
        """Penalize excessive contact forces."""
        # Implementation to get contact forces and penalize high forces
        pass

    def quaternion_to_z_axis(self, quat):
        """Convert quaternion to z-axis direction."""
        # Convert quaternion to rotation matrix and extract z-axis
        # Implementation using quaternion to rotation matrix conversion
        pass
```

### Balance Control

```python
class HumanoidBalanceRL:
    def __init__(self, robot_model):
        self.robot_model = robot_model
        self.com_reference = np.array([0.0, 0.0])  # Center of mass reference position
        self.max_com_deviation = 0.1  # Maximum allowed CoM deviation

    def get_balance_state(self):
        """Get state for balance control task."""
        # Center of mass position and velocity
        com_position = self.robot_model.get_com_position()
        com_velocity = self.robot_model.get_com_velocity()

        # Base orientation (for balance)
        base_orientation = self.robot_model.get_base_orientation()

        # Joint states
        joint_positions = self.robot_model.get_joint_positions()
        joint_velocities = self.robot_model.get_joint_velocities()

        # Combine state information
        state = np.concatenate([
            com_position[:2],  # X and Y CoM position
            com_velocity[:2],  # X and Y CoM velocity
            base_orientation,  # Base orientation
            joint_positions,
            joint_velocities
        ])

        return state

    def compute_balance_reward(self, state, action, next_state):
        """Compute reward for balance control."""
        # CoM position relative to reference
        com_pos = next_state[:2]  # First two elements are CoM position
        com_error = np.linalg.norm(com_pos - self.com_reference)

        # CoM velocity (should be minimal for balance)
        com_vel = next_state[2:4]  # Next two elements are CoM velocity
        com_vel_penalty = np.linalg.norm(com_vel) * 0.1

        # Base orientation (should be upright)
        base_orientation = next_state[4:8]  # Next four elements are orientation
        upright_reward = self.calculate_upright_reward(base_orientation)

        # Joint position penalty (avoid extreme joint angles)
        joint_penalty = self.calculate_joint_penalty(next_state[8:])

        # Energy penalty
        energy_penalty = np.sum(np.square(action)) * 0.001

        # Balance reward (negative of CoM error)
        balance_reward = -com_error

        total_reward = balance_reward - com_vel_penalty + upright_reward - joint_penalty - energy_penalty

        return max(total_reward, -10.0)

    def calculate_joint_penalty(self, joint_states):
        """Penalize extreme joint positions."""
        # Calculate penalty based on joint limits
        # Implementation to check joint angles against limits
        pass
```

## Simulation Environment for Training

### Isaac Sim Integration

```python
# Example of RL training in Isaac Sim
import omni
from omni.isaac.core import World
from omni.isaac.core.utils.stage import add_reference_to_stage
from omni.isaac.core.utils.nucleus import get_assets_root_path
from omni.isaac.core.robots import Robot
import numpy as np

class IsaacSimRLTraining:
    def __init__(self):
        self.world = World(stage_units_in_meters=1.0)
        self.robot = None
        self.rl_agent = None
        self.episode_count = 0
        self.max_episode_length = 1000

    def setup_environment(self):
        """Setup Isaac Sim environment for RL training."""
        # Get assets root path
        assets_root_path = get_assets_root_path()

        # Add humanoid robot
        humanoid_path = assets_root_path + "/Isaac/Robots/Humanoid/humanoid_instanceable.usd"
        add_reference_to_stage(usd_path=humanoid_path, prim_path="/World/HumanoidRobot")

        # Initialize robot
        self.robot = self.world.scene.add(
            Robot(
                prim_path="/World/HumanoidRobot",
                name="humanoid_robot",
                position=np.array([0, 0, 1.0]),
                orientation=np.array([0, 0, 0, 1])
            )
        )

        # Add terrain
        plane_path = assets_root_path + "/Isaac/Environments/Simple_Rooms/simple_room.usd"
        add_reference_to_stage(usd_path=plane_path, prim_path="/World/Room")

        # Setup RL agent
        self.setup_rl_agent()

    def setup_rl_agent(self):
        """Setup RL agent for humanoid control."""
        # Initialize RL agent with appropriate state and action dimensions
        state_dim = self.get_state_dimension()
        action_dim = self.get_action_dimension()
        action_space = self.get_action_space()

        self.rl_agent = SACAgent(state_dim, action_dim, action_space)

    def get_state_dimension(self):
        """Get the dimension of the state space."""
        # Example: joint positions, velocities, base pose, etc.
        return 48  # This would be calculated based on the actual robot

    def get_action_dimension(self):
        """Get the dimension of the action space."""
        # Number of actuated joints
        return 21  # This would be based on humanoid joint count

    def get_action_space(self):
        """Get the action space for the robot."""
        # Maximum joint velocities or torques
        return np.ones(self.get_action_dimension()) * 1.0  # Example: max 1.0 for each joint

    def train_episode(self):
        """Run one training episode."""
        # Reset environment
        self.world.reset()

        state = self.get_state()
        total_reward = 0
        step_count = 0

        for step in range(self.max_episode_length):
            # Get action from RL agent
            action = self.rl_agent.select_action(state)

            # Apply action to robot
            self.apply_action(action)

            # Step simulation
            self.world.step(render=True)

            # Get next state and reward
            next_state = self.get_state()
            reward = self.compute_reward(state, action, next_state)

            # Store experience in replay buffer
            done = self.is_episode_done(step)
            self.rl_agent.remember(state, action, reward, next_state, done)

            # Update agent
            if len(self.rl_agent.memory) > 1000:
                self.rl_agent.update_parameters()

            state = next_state
            total_reward += reward
            step_count += 1

            if done:
                break

        self.episode_count += 1
        return total_reward, step_count

    def get_state(self):
        """Get the current state from Isaac Sim."""
        # Extract state information from Isaac Sim
        # Joint positions, velocities, robot pose, etc.
        joint_positions = self.robot.get_joint_positions()
        joint_velocities = self.robot.get_joint_velocities()
        base_position = self.robot.get_world_poses()[0]
        base_orientation = self.robot.get_world_poses()[1]

        # Combine into state vector
        state = np.concatenate([
            joint_positions,
            joint_velocities,
            base_position,
            base_orientation
        ])

        return state

    def apply_action(self, action):
        """Apply action to the robot in Isaac Sim."""
        # Convert action to joint commands
        # This could be joint velocities, torques, or positions
        self.robot.apply_action(action)

    def compute_reward(self, state, action, next_state):
        """Compute reward for the action taken."""
        # Implement reward function based on task
        # This would be specific to the training objective
        pass

    def is_episode_done(self, step):
        """Check if episode is done."""
        # Check for fall, timeout, or task completion
        base_position = self.robot.get_world_poses()[0]

        # If base position is too low (robot fell), end episode
        if base_position[2] < 0.5:  # Adjust threshold based on robot height
            return True

        return step >= self.max_episode_length - 1
```

## Curriculum Learning for Humanoid Robots

### Progressive Task Difficulty

```python
class CurriculumLearning:
    def __init__(self):
        self.curriculum_stage = 0
        self.stage_thresholds = [1000, 5000, 10000, 20000]  # Steps to reach each stage
        self.current_difficulty = 0.0

    def get_current_task(self):
        """Get the current training task based on curriculum stage."""
        if self.curriculum_stage == 0:
            return "balance_still"
        elif self.curriculum_stage == 1:
            return "balance_slight_push"
        elif self.curriculum_stage == 2:
            return "balance_moving_base"
        elif self.curriculum_stage == 3:
            return "walking_forward"
        elif self.curriculum_stage == 4:
            return "walking_backward"
        elif self.curriculum_stage == 5:
            return "turning"
        else:
            return "complex_locomotion"

    def update_curriculum(self, episode_reward, episode_length):
        """Update curriculum based on performance."""
        # Calculate performance score
        performance_score = episode_reward / episode_length

        # Check if we can advance to next stage
        if (performance_score > self.get_stage_threshold(self.curriculum_stage) and
            self.get_total_steps() > self.stage_thresholds[self.curriculum_stage]):
            self.curriculum_stage = min(self.curriculum_stage + 1, len(self.stage_thresholds))

    def get_stage_threshold(self, stage):
        """Get performance threshold for advancing to next stage."""
        thresholds = [0.8, 0.7, 0.6, 0.5, 0.4, 0.3]  # Performance thresholds
        return thresholds[stage] if stage < len(thresholds) else 0.2

    def get_total_steps(self):
        """Get total training steps."""
        # Implementation to track total steps
        pass
```

## Transfer Learning and Sim-to-Real

### Domain Randomization

```python
class DomainRandomization:
    def __init__(self):
        self.randomization_params = {
            'friction': (0.5, 1.5),
            'mass': (0.8, 1.2),
            'damping': (0.8, 1.2),
            'actuator_strength': (0.9, 1.1),
            'sensor_noise': (0.0, 0.01),
            'gravity': (9.7, 9.9)
        }

    def randomize_environment(self):
        """Randomize environment parameters for domain randomization."""
        randomized_params = {}

        for param, (min_val, max_val) in self.randomization_params.items():
            if param == 'friction':
                randomized_params[param] = np.random.uniform(min_val, max_val)
            elif param == 'mass':
                randomized_params[param] = np.random.uniform(min_val, max_val)
            elif param == 'damping':
                randomized_params[param] = np.random.uniform(min_val, max_val)
            elif param == 'actuator_strength':
                randomized_params[param] = np.random.uniform(min_val, max_val)
            elif param == 'sensor_noise':
                randomized_params[param] = np.random.uniform(min_val, max_val)
            elif param == 'gravity':
                randomized_params[param] = np.random.uniform(min_val, max_val)

        return randomized_params

    def apply_randomization(self, robot_model, randomized_params):
        """Apply randomization to robot model."""
        # Apply randomized parameters to robot physics
        if 'friction' in randomized_params:
            robot_model.set_friction(randomized_params['friction'])

        if 'mass' in randomized_params:
            robot_model.set_mass_multiplier(randomized_params['mass'])

        if 'damping' in randomized_params:
            robot_model.set_damping_multiplier(randomized_params['damping'])

        if 'actuator_strength' in randomized_params:
            robot_model.set_actuator_strength(randomized_params['actuator_strength'])

        if 'gravity' in randomized_params:
            robot_model.set_gravity(randomized_params['gravity'])
```

## Multi-Task Learning

### Shared Policy Networks

```python
class MultiTaskRL:
    def __init__(self, tasks):
        self.tasks = tasks
        self.shared_encoder = SharedEncoder()
        self.task_specific_heads = nn.ModuleDict({
            task: TaskHead() for task in tasks
        })
        self.task_selector = TaskSelector(len(tasks))

    def forward(self, state, task_id):
        """Forward pass for multi-task learning."""
        # Shared feature extraction
        shared_features = self.shared_encoder(state)

        # Task-specific processing
        task_output = self.task_specific_heads[task_id](shared_features)

        return task_output

    def select_task(self, state):
        """Select which task to train on based on current state."""
        task_probs = self.task_selector(state)
        return torch.argmax(task_probs).item()

class SharedEncoder(nn.Module):
    def __init__(self):
        super(SharedEncoder, self).__init__()
        self.fc1 = nn.Linear(48, 256)  # Adjust input size based on state dimension
        self.fc2 = nn.Linear(256, 256)
        self.fc3 = nn.Linear(256, 128)

    def forward(self, x):
        x = F.relu(self.fc1(x))
        x = F.relu(self.fc2(x))
        x = F.relu(self.fc3(x))
        return x

class TaskHead(nn.Module):
    def __init__(self):
        super(TaskHead, self).__init__()
        self.fc1 = nn.Linear(128, 128)
        self.fc2 = nn.Linear(128, 64)  # Adjust output size based on action dimension
        self.mean = nn.Linear(64, 21)  # Mean of action distribution
        self.std = nn.Linear(64, 21)   # Std of action distribution

    def forward(self, x):
        x = F.relu(self.fc1(x))
        x = F.relu(self.fc2(x))
        mean = torch.tanh(self.mean(x))
        std = torch.sigmoid(self.std(x))
        return mean, std

class TaskSelector(nn.Module):
    def __init__(self, num_tasks):
        super(TaskSelector, self).__init__()
        self.fc = nn.Linear(48, 64)  # Adjust input size based on state dimension
        self.task_logits = nn.Linear(64, num_tasks)

    def forward(self, x):
        x = F.relu(self.fc(x))
        logits = self.task_logits(x)
        return F.softmax(logits, dim=-1)
```

## Performance Evaluation

### RL Metrics for Humanoid Control

```python
class RLMetrics:
    def __init__(self):
        self.episode_rewards = []
        self.episode_lengths = []
        self.success_rates = []
        self.stability_metrics = []
        self.energy_efficiency = []

    def calculate_metrics(self, episodes_data):
        """Calculate various RL metrics."""
        rewards = [ep['total_reward'] for ep in episodes_data]
        lengths = [ep['length'] for ep in episodes_data]

        # Average reward per episode
        avg_reward = sum(rewards) / len(rewards) if rewards else 0

        # Average episode length
        avg_length = sum(lengths) / len(lengths) if lengths else 0

        # Success rate (episodes that completed without falling)
        successful_episodes = [ep for ep in episodes_data if ep.get('success', False)]
        success_rate = len(successful_episodes) / len(episodes_data) if episodes_data else 0

        # Stability metric (average deviation from upright position)
        stability_metric = self.calculate_stability(episodes_data)

        # Energy efficiency (distance traveled per unit energy)
        energy_efficiency = self.calculate_energy_efficiency(episodes_data)

        return {
            'avg_reward': avg_reward,
            'avg_length': avg_length,
            'success_rate': success_rate,
            'stability': stability_metric,
            'energy_efficiency': energy_efficiency
        }

    def calculate_stability(self, episodes_data):
        """Calculate stability metric."""
        # Implementation to calculate average stability across episodes
        pass

    def calculate_energy_efficiency(self, episodes_data):
        """Calculate energy efficiency metric."""
        # Implementation to calculate distance traveled per unit energy
        pass

    def plot_training_progress(self):
        """Plot training progress metrics."""
        import matplotlib.pyplot as plt

        fig, axes = plt.subplots(2, 2, figsize=(12, 10))

        # Plot rewards
        axes[0, 0].plot(self.episode_rewards)
        axes[0, 0].set_title('Episode Rewards')
        axes[0, 0].set_xlabel('Episode')
        axes[0, 0].set_ylabel('Reward')

        # Plot success rates
        axes[0, 1].plot(self.success_rates)
        axes[0, 1].set_title('Success Rate')
        axes[0, 1].set_xlabel('Episode')
        axes[0, 1].set_ylabel('Success Rate')

        # Plot stability
        axes[1, 0].plot(self.stability_metrics)
        axes[1, 0].set_title('Stability Metric')
        axes[1, 0].set_xlabel('Episode')
        axes[1, 0].set_ylabel('Stability')

        # Plot energy efficiency
        axes[1, 1].plot(self.energy_efficiency)
        axes[1, 1].set_title('Energy Efficiency')
        axes[1, 1].set_xlabel('Episode')
        axes[1, 1].set_ylabel('Efficiency')

        plt.tight_layout()
        plt.show()
```

## Challenges and Solutions

### Common RL Challenges in Humanoid Control

```python
class RLChallengeSolutions:
    def __init__(self):
        self.safety_enabled = True
        self.exploration_strategy = "parameter_noise"
        self.sample_efficiency = "her"

    def safe_exploration(self, action, state):
        """Ensure exploration remains within safe bounds."""
        if self.safety_enabled:
            # Check if action would lead to dangerous state
            if self.would_lead_to_fall(action, state):
                # Modify action to be safer
                action = self.get_safe_action(action, state)

        return action

    def would_lead_to_fall(self, action, state):
        """Predict if action would cause robot to fall."""
        # Implementation to predict potential fall based on action and state
        pass

    def get_safe_action(self, action, state):
        """Get a safer alternative to the given action."""
        # Implementation to modify action to be safer
        pass

    def implement_her(self, episode_transitions):
        """Implement Hindsight Experience Replay."""
        # Convert failed episodes to successful ones with different goals
        her_transitions = []

        for transition in episode_transitions:
            # Add original transition
            her_transitions.append(transition)

            # Add hindsight transitions with alternative goals
            for _ in range(4):  # Generate 4 hindsight transitions per original
                hindsight_goal = self.sample_hindsight_goal(transition)
                her_transition = self.create_hindsight_transition(transition, hindsight_goal)
                her_transitions.append(her_transition)

        return her_transitions

    def sample_hindsight_goal(self, transition):
        """Sample a goal from the episode for Hindsight Experience Replay."""
        # Implementation to sample alternative goals
        pass

    def create_hindsight_transition(self, original_transition, new_goal):
        """Create a new transition with a different goal."""
        # Implementation to create hindsight transition
        pass
```

## Learning Objectives Achieved

After understanding this concept, you should be able to:
- Implement reinforcement learning algorithms for humanoid robot control
- Design reward functions for specific humanoid tasks (locomotion, balance)
- Integrate RL training with simulation environments like Isaac Sim
- Apply curriculum learning and domain randomization techniques
- Evaluate and optimize RL-based control policies for humanoid robots

**Difficulty**: Advanced