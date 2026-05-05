namespace Turno.Domain.Entities
{
    public class Mesa
    {
        public int MesaId { get; set; }

        public int Numero { get; set; }

        public string Estado { get; set; } = "Libre";

        public ICollection<Pedido> Pedidos { get; set; }
    }
}