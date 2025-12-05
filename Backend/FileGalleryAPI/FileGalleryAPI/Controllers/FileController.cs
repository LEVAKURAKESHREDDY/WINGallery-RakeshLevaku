using System.Security.Claims;
using FileGalleryAPI.Services;
using FileGalleryAPI.Validation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace FileGalleryAPI.Controllers
{
    [ApiController]
    [Route("api/files")]
    public class FileController : ControllerBase
    {
        private readonly FileService _fileService;
        private readonly AzureBlobService _azureBlobService;

        public FileController(FileService fileService, AzureBlobService azureBlobService)
        {
            _fileService = fileService;
            _azureBlobService = azureBlobService;
        }
        // upload image
        [HttpPost("upload")]
        [Authorize]                         
        [Consumes("multipart/form-data")]   
        public async Task<IActionResult> Upload(IFormFile? file)
        {
            var (ok, errors) = FileValidator.Check(file);
            if (!ok) return BadRequest(errors);

            if (file == null)
                return BadRequest("No file was uploaded.");

            string uploadedBy = User.Identity?.Name ?? "Unknown";

            string? idValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(idValue, out var userId))
                return Unauthorized("Invalid user id in token.");

            using var stream = file.OpenReadStream();

            var saved = await _fileService.SaveAsync(
                stream,
                file.FileName,
                file.ContentType,
                uploadedBy,
                userId);

            return Ok(saved);
        }
        //get all for current user
        [HttpGet]
        [Authorize]
        public async Task<IActionResult> GetAllForCurrentUser()
        {
            string? idValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(idValue, out var userId))
                return Unauthorized("Invalid user id in token.");

            var files = await _fileService.GetByUserIdAsync(userId);
            return Ok(files);
        }
        //get content by id
        [HttpGet("{id:int}/content")]
        //[Authorize]      
        [AllowAnonymous] 
        public async Task<IActionResult> GetContentById(int id)
        {
            var file = await _fileService.GetByIdAsync(id);
            if (file == null)
                return NotFound("File not found.");

            var download = await _azureBlobService.DownloadByUrlAsync(file.FileUrl);

            var contentType = string.IsNullOrWhiteSpace(file.ContentType)
                ? download.contentType
                : file.ContentType;

            return File(download.stream, contentType, file.FileName);
        }
        // delete image
        [HttpDelete("{id:int}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            string? idValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(idValue, out var userId))
                return Unauthorized("Invalid user id in token.");
            var file = await _fileService.GetByIdAsync(id);
            if (file == null)
                return NotFound("File not found.");
            bool isAdmin = User.IsInRole("Admin");
            if (!isAdmin && file.UserId != userId)
                return Forbid("You are not allowed to delete this file.");
            bool deleted = await _fileService.DeleteAsync(id);
            if (!deleted)
                return StatusCode(500, "Failed to delete file.");

            return NoContent();
        }
    }
}
