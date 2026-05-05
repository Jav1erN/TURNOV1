namespace Turno.Domain.Entities
{
    public class Pedido
    {
        public int PedidoId { get; set; }

        public DateTime Fecha { get; set; } = DateTime.UtcNow;

        public string Estado { get; set; } = "Pendiente";

        public int MesaId { get; set; }
        public Mesa Mesa { get; set; }

        public ICollection<PedidoDetalle> Detalles { get; set; } = new List<PedidoDetalle>();
    }
}