## Azure Container Registry
A private Docker registry. `az acr build -r shopacr -t shop-api:1.0 .` builds in the cloud and pushes.

> **In real projects:** CI pushes versioned API images; Container Apps or AKS pull them securely.

## Azure Container Apps
Serverless containers on managed Kubernetes: HTTP ingress, revisions with traffic splitting, KEDA autoscaling (including scale to zero on queue length), Dapr. The easiest way to run .NET microservices on Azure.

> **In real projects:** Run microservices with autoscaling (even to zero) without managing Kubernetes.

## AKS basics
Azure Kubernetes Service: managed control plane, you manage node pools. Full Kubernetes power — and complexity (networking, upgrades, ingress controllers).

> **In real projects:** Large platforms with many teams run on AKS for full Kubernetes control.

## Kubernetes core concepts
- **Pod**: one or more containers scheduled together.
- **Deployment**: keeps N replicas of a pod running; rolling updates.
- **Service**: stable network name/IP for a set of pods.
- **Ingress**: HTTP routing from outside.
- **ConfigMap / Secret**: configuration.
- **Liveness / readiness probes**: health checks.

> **In real projects:** Pods, deployments and services are the vocabulary every cloud-native team uses.

## Interview answers
- **Container Apps vs AKS?** Container Apps: serverless, no cluster to run, built-in scaling and revisions — most apps. AKS: full Kubernetes API and control for complex platforms, custom operators or strict networking needs, at a higher operational cost.
