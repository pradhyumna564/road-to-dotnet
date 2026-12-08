## Blob storage and access tiers
Files (images, PDFs, backups) in **containers**. Tiers: Hot, Cool, Cold, Archive — cheaper storage, costlier access. Lifecycle rules move old blobs automatically.

```csharp
var container = new BlobContainerClient(new Uri("https://shopstore.blob.core.windows.net/invoices"), new DefaultAzureCredential());
await container.UploadBlobAsync($"{orderId}.pdf", stream);
```

## SAS tokens
A Shared Access Signature is a signed URL granting limited, time-boxed access (e.g. read one blob for 15 minutes) — let browsers upload or download directly without your API in the middle.

## Queue storage
Simple, cheap queues (64 KB messages) for basic background work. Use Service Bus when you need ordering, topics, sessions or dead-lettering.

## Table storage
Cheap key-value/NoSQL storage with PartitionKey + RowKey; Cosmos DB for Table offers the same API with global distribution.
