export function esJugador(roles) {
  return Array.isArray(roles) && roles.includes('JUGADOR') && !roles.includes('ADMIN');
}

export function esUser(req, res, next) {
  if (!esJugador(req.roles)) {
    return res.status(403).json({ msg: 'Solo pueden acceder los jugadores' });
  }
  next();
}
