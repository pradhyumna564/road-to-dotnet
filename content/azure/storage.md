## Blob storage and access tiers
Files (images, PDFs, backups) in **containers**. Tiers: Hot, Cool, Cold, Archive — cheaper storage, costlier access. Lifecycle rules move old blobs automatically.

```csharp
var container = new BlobContainerClient(new Uri("https://shopstore.blob.core.windows.net/invoices"), new DefaultAzureCredential());
await container.UploadBlobAsync($"{orderId}.pdf", stream);
```

> **In real projects:** User uploads and invoices in Hot tier; old backups moved to Cool/Archive to save cost.

## SAS tokens
A Shared Access Signature is a signed URL granting limited, time-boxed access (e.g. read one blob for 15 minutes) — let browsers upload or download directly without your API in the middle.

> **In real projects:** Let a browser upload a file directly to Blob Storage for 10 minutes without exposing account keys.

## Queue storage
Simple, cheap queues (64 KB messages) for basic background work. Use Service Bus when you need ordering, topics, sessions or dead-lettering.

> **In real projects:** Simple, cheap queues for background work when Service Bus features aren't needed.

## Table storage
Cheap key-value/NoSQL storage with PartitionKey + RowKey; Cosmos DB for Table offers the same API with global distribution.

> **In real projects:** Cheap key-value storage for logs or settings at large scale.
