using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Asp.Versioning;
using BackEnd.interfaces;
using BackEnd.DTOs.v1;

namespace BackEnd.controller
{
    [ApiController]
    [ApiVersion("1.0")]
    [Route("api/v{version:apiVersion}/auth")]
    public class AuthV1Controller : ControllerBase
    {
        private const string RefreshTokenCookieName = "refreshToken";
        private readonly IAuthService _auth;

        public AuthV1Controller(IAuthService auth)
        {
            _auth = auth;
        }

        [HttpPost("register")]
        public async Task<IActionResult> CadastrarUsuario([FromBody] UserV1Dto user)
        {
            var response = await _auth.RegisterUser(user, GetClientIpAddress());
            if (!response.Sucesso)
            {
               return Unauthorized(response);
            }

            if (!string.IsNullOrEmpty(response.Dados?.RefreshToken))
            {
                SetRefreshTokenCookie(response.Dados.RefreshToken, response.Dados.RefreshTokenExpiresAt ?? DateTime.UtcNow.AddDays(7));
            }

            return StatusCode(201, response);
        }

        [HttpPost("login")]
        public async Task<IActionResult> Authenticate([FromBody] UserV1Dto userDto)
        {
            var response = await _auth.Authenticate(userDto, GetClientIpAddress());
            if (!response.Sucesso)
            {
                return BadRequest(response);
            }

            if (!string.IsNullOrEmpty(response.Dados?.RefreshToken))
            {
                SetRefreshTokenCookie(response.Dados.RefreshToken, response.Dados.RefreshTokenExpiresAt ?? DateTime.UtcNow.AddDays(7));
            }

            return Ok(response);
        }

        [HttpPost("refresh")]
        public async Task<IActionResult> RefreshToken()
        {
            var refreshToken = Request.Cookies[RefreshTokenCookieName];
            var response = await _auth.RefreshToken(refreshToken, GetClientIpAddress());

            if (!response.Sucesso)
            {
                DeleteRefreshTokenCookie();
                return Unauthorized(response);
            }

            if (!string.IsNullOrEmpty(response.Dados?.RefreshToken))
            {
                SetRefreshTokenCookie(response.Dados.RefreshToken, response.Dados.RefreshTokenExpiresAt ?? DateTime.UtcNow.AddDays(7));
            }

            return Ok(response);
        }

        [HttpPost("logout")]
        public async Task<IActionResult> Logout()
        {
            var refreshToken = Request.Cookies[RefreshTokenCookieName];
            var response = await _auth.RevokeToken(refreshToken, GetClientIpAddress());

            DeleteRefreshTokenCookie();
            return Ok(response);
        }

        [Authorize]
        [HttpGet("me")]
        public async Task<IActionResult> GetMe(CancellationToken cancellationToken)
        {
            if (!TryGetAuthenticatedUserId(out var userId))
            {
                return Unauthorized(ApiResponse<UserProfileV1Dto>.Erro("Identificador do usuário inválido ou ausente no token."));
            }

            var response = await _auth.GetUserProfileAsync(userId, cancellationToken);
            if (!response.Sucesso)
            {
                return NotFound(response);
            }

            return Ok(response);
        }

        private bool TryGetAuthenticatedUserId(out int userId)
        {
            var claimValue = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;

            if (int.TryParse(claimValue, out var parsedClaimId) && parsedClaimId > 0)
            {
                userId = parsedClaimId;
                return true;
            }

            userId = 0;
            return false;
        }

        private string? GetClientIpAddress()
        {
            if (Request.Headers.TryGetValue("X-Forwarded-For", out var forwardedFor))
            {
                var ip = forwardedFor.ToString().Split(',')[0].Trim();
                if (!string.IsNullOrEmpty(ip))
                    return ip;
            }

            return HttpContext.Connection.RemoteIpAddress?.ToString();
        }

        private void SetRefreshTokenCookie(string refreshToken, DateTime expires)
        {
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = Request.IsHttps,
                SameSite = SameSiteMode.Lax,
                Expires = expires,
                Path = "/api/v1/auth"
            };

            Response.Cookies.Append(RefreshTokenCookieName, refreshToken, cookieOptions);
        }

        private void DeleteRefreshTokenCookie()
        {
            Response.Cookies.Delete(RefreshTokenCookieName, new CookieOptions
            {
                HttpOnly = true,
                Secure = Request.IsHttps,
                SameSite = SameSiteMode.Lax,
                Path = "/api/v1/auth"
            });
        }
    }
}