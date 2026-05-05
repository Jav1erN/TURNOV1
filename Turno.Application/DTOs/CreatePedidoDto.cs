namespace Turno.Application.DTOs
{
    public class CreatePedidoDto
    {
        public int MesaId { get; set; }

        public List<CreatePedidoDetalleDto> Detalles { get; set; } = new();
    }
}