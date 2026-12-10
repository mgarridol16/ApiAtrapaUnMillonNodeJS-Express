export const esUser = (req, res, next) => {
    console.log(req.roles)
    if (!Array.isArray(req.roles) || !req.roles.includes('User') || req.roles.includes('Admin')){ //Hacemos una comprobación rutinaria de si se ha establecido.
        return res.status(403).json({'msg':'No es posible el acceso como user.'})
    }
    console.log(req.idToken + " accediendo como user...")
    next()
}
