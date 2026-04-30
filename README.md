# SafeWatch PPE Compliance Monitor

A production-grade Industrial PPE Monitoring System built with Node.js, Express, and React.

## Features
- **Real-time Monitoring**: (Simulated) high-accuracy person tracking and PPE association.
- **Rule-Based Alerting**: Only alerts if a violation persists for 20 seconds (configurable).
- **Escalation Engine**: Automatically escalates pending alerts to supervisors if managers don't respond within 5 minutes.
- **Role-Based Access**: Specialized views for Managers (Full Control) and Supervisors (High Priority).
- **Manual & Auto Modes**: Flexible monitoring configurations.

## Setup
1. **Model**: Place your `best.pt` file in the root directory (for real deployments).
2. **Feeds**: Place your video files in the `/videos/` directory.
3. **Run**: `npm run dev` to start the server.

## Default Credentials
- **Manager**: `manager@abc.com` / `manager123`
- **Supervisor**: `supervisor@abc.com` / `supervisor123`

## Architecture
- **Inference Pipeline**: Runs at 1 FPS (configurable) per cam to balance load.
- **Tracking**: Stable ID tracking for accurate temporal violation monitoring.
- **Persistence**: SQLite database for local-first, low-latency storage.
