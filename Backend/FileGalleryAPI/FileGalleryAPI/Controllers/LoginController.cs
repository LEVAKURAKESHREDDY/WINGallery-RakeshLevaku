using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using FileGalleryAPI.Data;
using FileGalleryAPI.Models;
using FileGalleryAPI.Validation;

namespace FileGalleryAPI.Controllers
{
    [ApiController]
    [Route("api/user")]
    public class LoginController : ControllerBase
    {
        private readonly AppDbContext db;
        private readonly IConfiguration config;

        public LoginController(AppDbContext db, IConfiguration config)
        {
            this.db = db;
            this.config = config;
        }
        // user register
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] User user)
        {
            var (ok, errors) = UserValidator.Check(user);
            if (!ok) return BadRequest(errors);
            if (user.Role == "Admin")
            {
                bool adminExists = await db.Users.AnyAsync(u => u.Role == "Admin");
                if (adminExists)
                    return BadRequest("Only one admin is allowed.");
            }
            bool exists = await db.Users.AnyAsync(u => u.UserName == user.UserName);
            if (exists) return BadRequest("UserName already exists.");

            db.Users.Add(user);
            await db.SaveChangesAsync();

            user.Password = "";
            return Ok(user);
        }
        // jwt token
        private string GenerateJwtToken(int userId, string userName, string role)
        {
            string key = config["Jwt:Key"];

            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
                new Claim(ClaimTypes.Name, userName),
                new Claim(ClaimTypes.Role, role)
            };
            var token = new JwtSecurityToken(
                claims: claims,
                expires: DateTime.UtcNow.AddHours(1),
                signingCredentials: credentials
            );
            return new JwtSecurityTokenHandler().WriteToken(token);
        }
        // login
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] User loginUser)
        {
            var (ok, errors) = UserValidator.Check(loginUser);
            if (!ok) return BadRequest(errors);
            var adminSection = config.GetSection("AdminCredentials");
            string? adminUserName = adminSection["UserName"];
            string? adminPassword = adminSection["Password"];
            if (!string.IsNullOrWhiteSpace(adminUserName) &&
                !string.IsNullOrWhiteSpace(adminPassword) &&
                loginUser.UserName == adminUserName &&
                loginUser.Password == adminPassword)
            {
                string adminToken = GenerateJwtToken(
                    userId: 1,
                    userName: adminUserName,
                    role: "Admin"
                );
                return Ok(new
                {
                    token = adminToken,
                    userName = adminUserName,
                    role = "Admin"
                });
            }
            var dbUser = await db.Users
                .FirstOrDefaultAsync(u => u.UserName == loginUser.UserName
                                       && u.Password == loginUser.Password);

            if (dbUser == null)
                return Unauthorized("Invalid username or password.");

            string userToken = GenerateJwtToken(
                userId: dbUser.Id,
                userName: dbUser.UserName,
                role: dbUser.Role
            );
            return Ok(new
            {
                token = userToken,
                userName = dbUser.UserName,
                role = dbUser.Role
            });
        }
    }
}
