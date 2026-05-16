using Microsoft.AspNetCore.SignalR;

namespace Turno.Api.Hubs
{
    public class PedidoHub : Hub
    {
        // Enlaza la terminal KDS (pantalla de cocina) al canal de actualizaciones vivas
        public async Task UnirseACocina()
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, "CocinaGroup");
        }
    }
}
