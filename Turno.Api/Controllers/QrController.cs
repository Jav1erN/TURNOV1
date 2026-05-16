using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using QRCoder;
using Turno.Domain.Entities; 
using Turno.Infrastructure.Persistence; 
using PedidoHub = Turno.Api.Hubs.PedidoHub;

namespace Turno.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class QrController : ControllerBase
    {
        private readonly TurnoDbContext _context; 
        private readonly IHubContext<PedidoHub> _hubContext;

        public QrController(TurnoDbContext context, IHubContext<PedidoHub> hubContext)
        {
            _context = context;
            _hubContext = hubContext;
        }

        // ==========================================
        // 1. OBTENER MENÚ POR MESA (Validación de Stock)
        // ==========================================
        // GET /api/qr/mesa/1/menu
        [HttpGet("mesa/{numeroMesa}/menu")]
        public async Task<IActionResult> GetMenuPorMesa(int numeroMesa)
        {
            // Valida que la mesa del QR físico escaneado exista en la picantería
            var mesaExiste = await _context.Set<Mesa>().AnyAsync(m => m.Numero == numeroMesa);
            if (!mesaExiste) return NotFound(new { mensaje = $"La mesa {numeroMesa} no existe." });

            // REQUERIMIENTO: Validación directa de stock (Solo platos disponibles con Stock > 0)
            var productosMenu = await _context.Set<Producto>()
                .Where(p => p.Stock > 0) 
                .ToListAsync();

            // Retorna la estructura limpia mapeando la mesa solicitante para el frontend
            var respuestaFlujoQr = new
            {
                MesaId = numeroMesa,
                CartaDisponible = productosMenu
            };

            return Ok(respuestaFlujoQr);
        }

        // ==========================================
        // 2. REGISTRAR COMANDA DESDE QR EN TIEMPO REAL
        // ==========================================
        // POST /api/qr/mesa/1/pedido
        [HttpPost("mesa/{numeroMesa}/pedido")]
        public async Task<IActionResult> RegistrarPedidoQr(int numeroMesa, [FromBody] PedidoQrDto dto)
        {
            if (dto == null || !dto.Detalles.Any()) return BadRequest("La comanda no contiene platos.");

            // Verifica nuevamente que la mesa exista antes de procesar la comanda
            var mesaExiste = await _context.Set<Mesa>().AnyAsync(m => m.Numero == numeroMesa);
            if (!mesaExiste) return NotFound(new { mensaje = $"No se puede procesar el pedido. La mesa {numeroMesa} no existe." });

            // LÓGICA DE ACTUALIZACIÓN DE STOCK (OPCIONAL / RECOMENDADA)
            // Aquí puedes restar la cantidad pedida de la tabla "Productos" para que el stock disminuya en vivo

            // Estructura de la notificación inmediata para la pantalla KDS de la cocina
            var notificacionKds = new 
            { 
                Mesa = numeroMesa, 
                Fecha = DateTime.Now.ToString("HH:mm:ss"), 
                Estado = "Pendiente",
                Detalles = dto.Detalles
            };

            // Notificación vía WebSockets (SignalR) al grupo virtual de cocina
            await _hubContext.Clients.Group("CocinaGroup").SendAsync("RecibirNuevoPedido", notificacionKds);

            return StatusCode(201, new { mensaje = $"Pedido de la Mesa {numeroMesa} enviado a cocina con éxito." });
        }

        // ==========================================
        // 3. GENERAR CÓDIGO QR PARA UNA MESA ESPECÍFICA
        // ==========================================
        // GET /api/qr/mesa/1/generar
        [HttpGet("mesa/{numeroMesa}/generar")]
        public async Task<IActionResult> GenerarCodigoQrMesa(int numeroMesa)
        {
            // 1. Validar primero que la mesa exista en la base de datos de la picantería
            var mesaExiste = await _context.Set<Mesa>().AnyAsync(m => m.Numero == numeroMesa);
            if (!mesaExiste) return NotFound(new { mensaje = $"No se puede generar el QR. La mesa {numeroMesa} no existe." });

            // 2. Definir la URL real a la que apuntará el celular del cliente (Tu Frontend en React)
            string urlMesaFrontend = $"http://localhost:5173/mesa/{numeroMesa}";

            // 3. Lógica pura para renderizar con la sintaxis de QRCoder 1.8.0
            using (var qrGenerator = new QRCodeGenerator()) // 'r' minúscula en la versión 1.8.0
            using (var qrCodeData = qrGenerator.CreateQrCode(urlMesaFrontend, QRCodeGenerator.ECCLevel.Q))
            using (var qrCode = new PngByteQRCode(qrCodeData)) 
            {
                byte[] qrCodeBytes = qrCode.GetGraphic(20); 
                
                // Retorna directamente el archivo binario como imagen PNG al navegador
                return File(qrCodeBytes, "image/png");
            }
        }
    }

    public class PedidoQrDto
    {
        public List<DetalleItemDto> Detalles { get; set; } = new();
    }

    public class DetalleItemDto
    {
        public int ProductoId { get; set; }
        public int Cantidad { get; set; }
    }
}
