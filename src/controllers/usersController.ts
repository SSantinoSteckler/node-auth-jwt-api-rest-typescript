import type { Request, Response } from "express";
import { hashPassword } from "../services/password.service.js";
import prisma from "../models/user.js";

export const createUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!password) {
      res.status(400).json({ error: "Password requerido" });
      return;
    }
    if (!email) {
      res.status(400).json({ error: "Email requerido" });
      return;
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });

    res.status(201).json(user);
  } catch (error: any) {
    if (error?.code === "P2002" && error?.meta?.target?.includes("email")) {
      res.status(400).json({ error: "El mail ingresado ya existe" });
    }
    res.status(500).json({ error: "Error registering user" });
    console.log(error);
  }
};

export const getAllUsers = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const users = await prisma.user.findMany();
    res.status(200).json(users);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Error registering user" });
  }
};

export const getUserById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = req.params.id;
  if (!id || typeof id !== "string") {
    res.status(400).json({ error: "ID inválido" });
    return;
  }
  const userId = parseInt(id);

  try {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      res.status(200).json({ error: "El usuario no fue encontrado" });
      return;
    }

    res.status(200).json(user);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Error registering user" });
  }
};

export const updateUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = req.params.id;
  if (!id || typeof id !== "string") {
    res.status(400).json({ error: "ID inválido" });
    return;
  }
  const userId = parseInt(id);

  const { email, password } = req.body;

  try {
    let dataToUpdate: any = { ...req.body };

    if (password) {
      const hashedPassword = await hashPassword(password);
      dataToUpdate.password = hashedPassword;
    }

    if (email) {
      dataToUpdate.email = email;
    }

    const user = await prisma.user.update({
      where: {
        id: userId,
      },
      data: dataToUpdate,
    });

    res.status(200).json(user);
  } catch (error: any) {
    if (error?.code === "P2002" && error?.meta?.target?.includes("email")) {
      res.status(400).json({ error: "El mail ingresado ya existe" });
    } else if (error?.code === "P2025") {
      res.status(404).json({ error: "Usuario no encontrado" });
    } else {
      console.log(error);
      res.status(500).json({ error: "Error updating user" });
    }
  }
};

export const deleteUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = req.params.id;
  if (!id || typeof id !== "string") {
    res.status(400).json({ error: "ID inválido" });
    return;
  }
  const userId = parseInt(id);

  try {
    await prisma.user.delete({
      where: {
        id: userId,
      },
    });

    res
      .status(200)
      .json({ message: "El usuario fue correctamente eliminado" })
      .end();
  } catch (error: any) {
    if (error?.code === "P2025") {
      res.status(404).json({ error: "Usuario no encontrado" });
    } else {
      console.log(error);
      res.status(500).json({ error: "Error updating user" });
    }
  }
};
