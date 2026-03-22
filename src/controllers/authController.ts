import type { Response, Request } from "express";
import { comparePassword, hashPassword } from "../services/password.service.js";
import prisma from "../models/user.js";
import { generateToken } from "../services/auth.service.js";

export const register = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  try {
    if (!password) {
      res.status(400).json({ error: "Password requerido" });
      return;
    }
    if (!email) {
      res.status(400).json({ error: "Email requerido" });
      return;
    }

    const hashedPassword = await hashPassword(password);
    console.log("Hashed password:", hashedPassword);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });

    console.log(user);

    const token = generateToken(user);
    res.status(201).json({ token });
  } catch (error: any) {
    if (error?.code === "P2002" && error?.meta?.target?.includes("email")) {
      res.status(400).json({ error: "El mail ingresado ya existe" });
    }
    res.status(500).json({ error: "Error registering user" });
    console.log(error);
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  try {
    if (!password) {
      res.status(400).json({ error: "Password requerido" });
      return;
    }
    if (!email) {
      res.status(400).json({ error: "Email requerido" });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(404).json({ error: "Usuario no encontrado" });
      return;
    }

    const passwordMatch = await comparePassword(password, user.password); //Comparador de contraseñas
    if (!passwordMatch) {
      res.status(401).json({ error: "Usuario y contraseñas no coinciden" });
    }

    const token = generateToken(user);
    res.status(200).json({ token });
  } catch (error) {
    console.log(error);
  }
};
