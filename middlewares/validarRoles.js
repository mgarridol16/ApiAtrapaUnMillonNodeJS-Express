
export const esAdmin = (req, res, next) => {
    if (!Array.isArray(req.roles) || !req.roles.includes('Admin')){ //Hacemos una comprobación rutinaria de si se ha establecido.
        return res.status(403).json({'msg':'No es posible el acceso como admin.'})
    }
    console.log(req.idToken + " accediendo como admin...");
    next();
}

export const esAlumno = (req, res, next) => {
    console.log(req.roles)
    if (!Array.isArray(req.roles) || !req.roles.includes('User')){ //Hacemos una comprobación rutinaria de si se ha establecido.
        return res.status(403).json({'msg':'No es posible el acceso como user.'})
    }
    console.log(req.idToken + " accediendo como user...")
    next();
}
