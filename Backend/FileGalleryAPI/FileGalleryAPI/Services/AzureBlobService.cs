using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;

namespace FileGalleryAPI.Services
{
    public class AzureBlobService
    {
        private readonly BlobContainerClient container;

        public AzureBlobService(IConfiguration config)
        {
            string conn = config.GetConnectionString("AzureBlobStorage");
            string containerName = config["AzureBlob:ContainerName"];

            var serviceClient = new BlobServiceClient(conn);
            container = serviceClient.GetBlobContainerClient(containerName);

            container.CreateIfNotExists();
        }

        public async Task<(string blobName, string url)> UploadAsync(
            Stream stream,
            string fileName,
            string contentType)
        {
            string blobName = Guid.NewGuid().ToString("N") + "-" + fileName;
            var blob = container.GetBlobClient(blobName);

            var headers = new BlobHttpHeaders
            {
                ContentType = contentType
            };

            await blob.UploadAsync(stream, headers);

            return (blobName, blob.Uri.ToString());
        }

        public async Task DeleteByUrlAsync(string fileUrl)
        {
            if (string.IsNullOrWhiteSpace(fileUrl))
                return;

            var uri = new Uri(fileUrl);
            string blobName = uri.Segments.Last(); 

            var blob = container.GetBlobClient(blobName);
            await blob.DeleteIfExistsAsync();
        }
        public async Task<(Stream stream, string contentType)> DownloadByUrlAsync(string fileUrl)
        {
            var uri = new Uri(fileUrl);
            string blobName = uri.Segments.Last();

            var blobClient = container.GetBlobClient(blobName);

            BlobDownloadResult result = await blobClient.DownloadContentAsync();

            var bytes = result.Content.ToArray();
            var memoryStream = new MemoryStream(bytes);

            string contentType = result.Details.ContentType ?? "application/octet-stream";

            return (memoryStream, contentType);
        }
    }
}
