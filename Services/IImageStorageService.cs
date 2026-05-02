using CropDisease.Api.Models;
using Microsoft.AspNetCore.Http;

namespace CropDisease.Api.Services;

public interface IImageStorageService
{
    Task<UploadedImage> StoreAsync(IFormFile file, Guid userId, CancellationToken cancellationToken);
}
