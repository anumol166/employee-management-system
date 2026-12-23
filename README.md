# Employee Management System – Automated DevOps CI/CD Project

A containerized Employee Management REST API built using Node.js and MySQL, with an automated CI/CD pipeline using Jenkins, Docker, GitHub and Kubernetes.

## Project Overview

This project demonstrates an end-to-end DevOps workflow, from source code management to automated application deployment.

Whenever code is pushed to the GitHub repository, a webhook triggers the Jenkins pipeline. Jenkins executes automated tests, builds a Docker image, pushes it to Docker Hub and deploys the updated application to Kubernetes.

## Technology Stack

| Category | Technologies |
|---|---|
| Application | Node.js, Express.js |
| Database | MySQL 8 |
| Testing | Jest, Supertest |
| Version Control | Git, GitHub |
| CI/CD | Jenkins |
| Containerization | Docker, Docker Compose |
| Container Registry | Docker Hub |
| Orchestration | Kubernetes, Minikube |
| Networking | Kubernetes Services, Ingress |
| Autoscaling | Kubernetes HPA |
| Infrastructure | Linux Mint, VirtualBox |

## Architecture

```text
                 Developer
                     |
                     v
                  GitHub
                     |
              GitHub Webhook
                     |
                     v
              Jenkins Controller
                     |
                Jenkins Agent
                     |
          +----------+----------+
          |          |          |
          v          v          v
        Tests    Docker Build  Validation
                     |
                     v
                 Docker Hub
                     |
                     v
             Kubernetes Deployment
                     |
              +------+------+
              |             |
              v             v
          Node.js App     MySQL
              |
              v
         Kubernetes Ingress
              |
              v
        Application Access
```

## Application Features

- REST API for employee management.
- MySQL database connectivity.
- Employee data operations using API endpoints.
- Health-check endpoint for application monitoring.
- Environment-based application configuration.

## CI/CD Pipeline

The Jenkins pipeline automates the following stages:

1. **Checkout:** Retrieves the latest source code from GitHub.
2. **Testing:** Executes unit tests and database integration tests.
3. **Docker Build:** Builds the application image using the Dockerfile.
4. **Docker Hub Push:** Publishes the image with build-specific and latest tags.
5. **Kubernetes Deployment:** Updates the application deployment with the newly built image.
6. **Rollout Verification:** Checks whether the updated application deployment becomes healthy.

GitHub webhook integration automatically triggers the pipeline whenever changes are pushed to the main branch.

## Kubernetes Implementation

The application is deployed on a local Minikube Kubernetes cluster.

Implemented Kubernetes components:

- Deployments for the application and MySQL.
- ClusterIP service for MySQL.
- NodePort service for the application.
- Ingress for application access.
- Persistent Volume Claim for MySQL data.
- ConfigMap and Secrets for application configuration.
- Liveness and readiness probes.
- CPU and memory resource requests and limits.
- Horizontal Pod Autoscaler (HPA).

## Automated Testing

The project includes:

- Unit testing with Jest.
- API testing with Supertest.
- Integration testing against a MySQL test database.

**Test result:** 9 tests passed (6 unit tests and 3 integration tests).

## Repository

GitHub: https://github.com/anumol166/employee-management-system

Docker Hub: https://hub.docker.com/r/anumol166/employee-management-app

## Learning Outcomes

Through this project, I gained practical experience in:

- Linux administration and command-line operations.
- Git and GitHub source code management.
- Docker image creation and container management.
- Jenkins controller-agent architecture.
- Automated CI/CD pipeline implementation.
- Kubernetes deployments, services and networking.
- Application health monitoring and autoscaling.
- Managing credentials and configuration in deployment workflows.

---

**Project:** Employee Management System  
**Focus:** Hands-on DevOps and CI/CD Automation
