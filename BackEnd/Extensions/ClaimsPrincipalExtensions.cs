#nullable enable
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace BackEnd.Extensions;

public static class ClaimsPrincipalExtensions
{
    public static bool TryGetAuthenticatedUserId(this ClaimsPrincipal? user, out int userId)
    {
        var claimValue = user?.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? user?.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;

        if (int.TryParse(claimValue, out var parsedClaimId) && parsedClaimId > 0)
        {
            userId = parsedClaimId;
            return true;
        }

        userId = 0;
        return false;
    }
}
