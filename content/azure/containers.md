## Azure Container Registry
A private Docker registry. `az acr build -r shopacr -t shop-api:1.0 .` builds in the cloud and pushes.

## Azure Container Apps
Serverless containers on managed Kubernetes: HTTP ingress, revisions with traffic splitting, KEDA autoscaling (including scale to zero on queue length), Dapr. The easiest way to run .NET microservices on Azure.

## AKS basics
Azure Kubernetes Service: managed control plane, you manage node pools. Full Kubernetes power — and complexity (networking, upgrades, ingress controllers).

## Kubernetes core concepts
- **Pod**: one or more containers scheduled together.
- **Deployment**: keeps N replicas of a pod running; rolling updates.
- **Service**: stable network name/IP for a set of pods.
- **Ingress**: HTTP routing from outside.
- **ConfigMap / Secret**: configuration.
- **Liveness / readiness probes**: health checks.

## Interview answers
- **Container Apps vs AKS?** Container Apps: serverless, no cluster to run, built-in scaling and revisions — most apps. AKS: full Kubernetes API and control for complex platforms, custom operators or strict networking needs, at a higher operational cost.
