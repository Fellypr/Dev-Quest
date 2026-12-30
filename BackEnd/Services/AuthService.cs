using BackEnd.Data;
using BackEnd.DTOs.v1;
using BackEnd.interfaces;
using BackEnd.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using BCryptNet = BCrypt.Net.BCrypt;

namespace BackEnd.services
{
    public class AuthService : IAuthService
    {
        private readonly AppDbContext _context;
        private readonly IJwtService _jwtService;
        private readonly IGamificationService _gamificationService;
        private readonly ILogger<AuthService> _logger;

        public AuthService(
            AppDbContext context,
            IJwtService jwtService,
            IGamificationService gamificationService,
            ILogger<AuthService> logger)
        {
            _context = context;
            _jwtService = jwtService;
            _gamificationService = gamificationService;
            _logger = logger;
        }

        public async Task<ApiResponse<UserV1Response>> RegisterUser(UserV1Dto userDto, string? ipAddress = null)
        {
            var emailExists = await _context.AppUsers.AnyAsync(user => user.Email == userDto.Email);
            if (emailExists)
            {
                return ApiResponse<UserV1Response>.Erro("Essa conta já existe.");
            }

            string passwordHash = BCryptNet.HashPassword(userDto.Password);

            var user = new Users
            {
                UserName = userDto.UserName,
                Email = userDto.Email,
                Password = passwordHash,
                LevelTitle = GamificationService.NotInformedLevelTitle,
                TotalXp = 0,
                LevelNumber = 0
            };

            _context.AppUsers.Add(user);
            await _context.SaveChangesAsync();

            var accessToken = _jwtService.GenerateAccessToken(user);
            var (rawRefreshToken, refreshTokenEntity) = _jwtService.GenerateRefreshToken(user.Id, ipAddress);

            _context.RefreshTokens.Add(refreshTokenEntity);
            await _context.SaveChangesAsync();

            var userResponse = new UserV1Response
            {
                UserName = user.UserName,
                Email = user.Email,
                TotalXp = user.TotalXp,
                LevelNumber = user.LevelNumber,
                LevelTitle = user.LevelTitle,
                Token = accessToken,
                RefreshToken = rawRefreshToken,
                RefreshTokenExpiresAt = refreshTokenEntity.ExpiresAt
            };

            return ApiResponse<UserV1Response>.Ok(userResponse, "Usuário cadastrado com sucesso");
        }

        public async Task<ApiResponse<UserV1Response>> Authenticate(UserV1Dto userDto, string? ipAddress = null)
        {
            var userExist = await _context.AppUsers
                .FirstOrDefaultAsync(u => u.Email == userDto.Email || u.UserName == userDto.UserName);

            if (userExist == null)
            {
                return ApiResponse<UserV1Response>.Erro("Usuário não encontrado");
            }

            if (!BCryptNet.Verify(userDto.Password, userExist.Password))
            {
                return ApiResponse<UserV1Response>.Erro("Usuário ou senha incorretos");
            }

            var accessToken = _jwtService.GenerateAccessToken(userExist);
            var (rawRefreshToken, refreshTokenEntity) = _jwtService.GenerateRefreshToken(userExist.Id, ipAddress);

            _context.RefreshTokens.Add(refreshTokenEntity);
            await _context.SaveChangesAsync();

            var userResponse = new UserV1Response
            {
                UserName = userExist.UserName,
                Email = userExist.Email,
                TotalXp = userExist.TotalXp,
                LevelNumber = userExist.LevelNumber,
                LevelTitle = userExist.LevelTitle,
                Token = accessToken,
                RefreshToken = rawRefreshToken,
                RefreshTokenExpiresAt = refreshTokenEntity.ExpiresAt
            };

            return ApiResponse<UserV1Response>.Ok(userResponse, $"Bem vindo de volta {userResponse.UserName}");
        }

        public async Task<ApiResponse<UserV1Response>> RefreshToken(string? refreshToken, string? ipAddress = null)
        {
            if (string.IsNullOrWhiteSpace(refreshToken))
            {
                return ApiResponse<UserV1Response>.Erro("Token de renovação não fornecido.");
            }

            // O front manda o token puro, entao a gente calcula o hash dele pra achar a linha certa no banco
            var tokenHash = _jwtService.HashToken(refreshToken);

            var tokenEntity = await _context.RefreshTokens
                .Include(rt => rt.User)
                .FirstOrDefaultAsync(rt => rt.TokenHash == tokenHash);

            if (tokenEntity == null)
            {
                return ApiResponse<UserV1Response>.Erro("Token de renovação inválido ou expirado.");
            }

            // DETECÇÃO DE REUSO (REPLAY ATTACK - SCRUM-14):
            // Se o token já foi revogado e tem substituto, alguém tentou usar um token antigo (possível vazamento/ataque).
            // A regra de segurança manda cancelar na hora todas as sessões ativas do usuário para proteção.
            if (tokenEntity.IsRevoked && !string.IsNullOrEmpty(tokenEntity.ReplacedByTokenHash))
            {
                var activeTokens = await _context.RefreshTokens
                    .Where(rt => rt.UserId == tokenEntity.UserId && rt.RevokedAt == null && rt.ExpiresAt > DateTime.UtcNow)
                    .ToListAsync();

                foreach (var activeToken in activeTokens)
                {
                    activeToken.RevokedAt = DateTime.UtcNow;
                    activeToken.RevokedByIp = ipAddress;
                    activeToken.ReplacedByTokenHash = "REVOKED_FAMILY_REPLAY_ATTACK";
                }

                await _context.SaveChangesAsync();

                _logger.LogWarning("🚨 ALERTA DE SEGURANÇA: Tentativa de reuso de Refresh Token detectada para o UserId {UserId} a partir do IP {IpAddress}. Todos os tokens ativos foram revogados.", tokenEntity.UserId, ipAddress ?? "Desconhecido");

                return ApiResponse<UserV1Response>.Erro("Violação de segurança detectada: tentativa de reuso de token. Todas as sessões foram encerradas por segurança. Faça login novamente.");
            }

            if (!tokenEntity.IsActive)
            {
                return ApiResponse<UserV1Response>.Erro("Token de renovação inválido ou expirado.");
            }

            // Gera o novo token já associado ao IP do requisitante
            var (newRawRefreshToken, newRefreshTokenEntity) = _jwtService.GenerateRefreshToken(tokenEntity.UserId, ipAddress);
            var newAccessToken = _jwtService.GenerateAccessToken(tokenEntity.User);

            // Invalida o token antigo, anota quem revogou e salva o hash do token novo que o substituiu (SCRUM-13)
            tokenEntity.RevokedAt = DateTime.UtcNow;
            tokenEntity.RevokedByIp = ipAddress;
            tokenEntity.ReplacedByTokenHash = newRefreshTokenEntity.TokenHash;

            _context.RefreshTokens.Add(newRefreshTokenEntity);
            await _context.SaveChangesAsync();

            var userResponse = new UserV1Response
            {
                UserName = tokenEntity.User.UserName,
                Email = tokenEntity.User.Email,
                TotalXp = tokenEntity.User.TotalXp,
                LevelNumber = tokenEntity.User.LevelNumber,
                LevelTitle = tokenEntity.User.LevelTitle,
                Token = newAccessToken,
                RefreshToken = newRawRefreshToken,
                RefreshTokenExpiresAt = newRefreshTokenEntity.ExpiresAt
            };

            return ApiResponse<UserV1Response>.Ok(userResponse, "Token renovado com sucesso");
        }

        public async Task<ApiResponse<bool>> RevokeToken(string? refreshToken, string? ipAddress = null)
        {
            if (string.IsNullOrWhiteSpace(refreshToken))
            {
                return ApiResponse<bool>.Ok(true, "Nenhuma sessão ativa encontrada.");
            }

            var tokenHash = _jwtService.HashToken(refreshToken);

            var tokenEntity = await _context.RefreshTokens
                .FirstOrDefaultAsync(rt => rt.TokenHash == tokenHash);

            if (tokenEntity != null && tokenEntity.IsActive)
            {
                tokenEntity.RevokedAt = DateTime.UtcNow;
                tokenEntity.RevokedByIp = ipAddress;
                await _context.SaveChangesAsync();
            }

            return ApiResponse<bool>.Ok(true, "Sessão encerrada com sucesso.");
        }

        public async Task<ApiResponse<UserProfileV1Dto>> GetUserProfileAsync(int userId, CancellationToken cancellationToken = default)
        {
            var user = await _context.AppUsers
                .AsNoTracking()
                .FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);

            if (user == null)
            {
                return ApiResponse<UserProfileV1Dto>.Erro("Usuário não encontrado.");
            }

            var specialtyRows = await _context.UserSpecialtyProgresses
                .AsNoTracking()
                .Where(s => s.UserId == userId)
                .OrderByDescending(s => s.TotalXp)
                .ToListAsync(cancellationToken);

            var specialties = specialtyRows.Select(s =>
            {
                bool isSpecialtyUninitialized = s.LevelNumber <= 0
                    || string.IsNullOrWhiteSpace(s.LevelTitle)
                    || string.Equals(s.LevelTitle.Trim(), GamificationService.NotInformedLevelTitle, StringComparison.OrdinalIgnoreCase);

                return new SpecialtyProgressV1Dto
                {
                    Specialty = s.Specialty,
                    TotalXp = s.TotalXp,
                    LevelNumber = s.LevelNumber,
                    LevelTitle = s.LevelTitle,
                    NextLevelMinXp = isSpecialtyUninitialized
                        ? null
                        : _gamificationService.CalculateLevel(s.TotalXp).NextLevelMinXp
                };
            }).ToList();

            bool isNewUser = user.LevelNumber <= 0
                || string.IsNullOrWhiteSpace(user.LevelTitle)
                || string.Equals(user.LevelTitle.Trim(), GamificationService.NotInformedLevelTitle, StringComparison.OrdinalIgnoreCase);

            if (isNewUser)
            {
                var newUserProfile = new UserProfileV1Dto
                {
                    UserName = user.UserName,
                    Email = user.Email,
                    TotalXp = user.TotalXp,
                    LevelNumber = 0,
                    LevelTitle = GamificationService.NotInformedLevelTitle,
                    NextLevelMinXp = null,
                    Specialties = specialties
                };

                return ApiResponse<UserProfileV1Dto>.Ok(newUserProfile, "Perfil carregado com sucesso.");
            }

            var levelInfo = _gamificationService.CalculateLevel(user.TotalXp);

            var profile = new UserProfileV1Dto
            {
                UserName = user.UserName,
                Email = user.Email,
                TotalXp = user.TotalXp,
                LevelNumber = user.LevelNumber,
                LevelTitle = user.LevelTitle,
                NextLevelMinXp = levelInfo.NextLevelMinXp,
                Specialties = specialties
            };

            return ApiResponse<UserProfileV1Dto>.Ok(profile, "Perfil carregado com sucesso.");
        }
    }
}
