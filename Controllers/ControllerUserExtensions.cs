using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace CropDisease.Api.Controllers;

internal static class ControllerUserExtensions
{
    public static Guid GetUserId(this ControllerBase controller)
    {
        var userId = controller.User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(userId, out var parsed)
            ? parsed
            : throw new InvalidOperationException("Authenticated user id claim is missing.");
    }
}
