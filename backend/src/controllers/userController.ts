import { Request, Response } from "express";
import { FieldValue } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { db } from "../config/firebase";
import { AuthRequest } from "../middleware/authMiddleware";

const usersCollection = db.collection("users");

/* =====================================================
   GET CURRENT USER
   GET /api/users/me
===================================================== */

export const getCurrentUser = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const uid = req.user?.uid;

    if (!uid) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const userDoc = await usersCollection.doc(uid).get();

    // If Firestore profile doesn't exist yet,
    // create it from Firebase Auth information.
    if (!userDoc.exists) {
      const firebaseUser = await getAuth().getUser(uid);

      const newUser = {
        uid,
        name: firebaseUser.displayName || "",
        email: firebaseUser.email || "",
        photoURL: firebaseUser.photoURL || "",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      };

      await usersCollection.doc(uid).set(newUser);

      const createdDoc = await usersCollection
        .doc(uid)
        .get();

      return res.json({
        success: true,
        user: {
          id: createdDoc.id,
          ...createdDoc.data(),
        },
      });
    }

    return res.json({
      success: true,
      user: {
        id: userDoc.id,
        ...userDoc.data(),
      },
    });
  } catch (error) {
    console.error("Get current user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user",
    });
  }
};

/* =====================================================
   UPDATE CURRENT USER
   PUT /api/users/me
===================================================== */

export const updateCurrentUser = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const uid = req.user?.uid;

    if (!uid) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const {
      name,
      photoURL,
    } = req.body;

    const updateData: Record<string, unknown> = {};

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        !name.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty",
        });
      }

      updateData.name = name.trim();
    }

    if (photoURL !== undefined) {
      updateData.photoURL = photoURL || "";
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided for update",
      });
    }

    updateData.updatedAt =
      FieldValue.serverTimestamp();

    const userRef =
      usersCollection.doc(uid);

    const existingUser =
      await userRef.get();

    if (!existingUser.exists) {
      return res.status(404).json({
        success: false,
        message: "User profile not found",
      });
    }

    await userRef.update(updateData);

    // Keep Firebase Auth profile in sync.
    const firebaseUpdate: {
      displayName?: string;
      photoURL?: string;
    } = {};

    if (name !== undefined) {
      firebaseUpdate.displayName =
        name.trim();
    }

    if (photoURL !== undefined) {
      firebaseUpdate.photoURL =
        photoURL || "";
    }

    if (Object.keys(firebaseUpdate).length > 0) {
      await getAuth().updateUser(
        uid,
        firebaseUpdate,
      );
    }

    const updatedUser =
      await userRef.get();

    return res.json({
      success: true,
      user: {
        id: updatedUser.id,
        ...updatedUser.data(),
      },
    });
  } catch (error) {
    console.error(
      "Update current user error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update user",
    });
  }
};

/* =====================================================
   DELETE CURRENT USER
   DELETE /api/users/me
===================================================== */

export const deleteCurrentUser = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    const uid = req.user?.uid;

    if (!uid) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    // Delete user's tickets first.
    const ticketsSnapshot = await db
      .collection("tickets")
      .where("userId", "==", uid)
      .get();

    const batch = db.batch();

    ticketsSnapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
    });

    // Delete Firestore profile.
    batch.delete(
      usersCollection.doc(uid),
    );

    await batch.commit();

    // Delete Firebase Auth account.
    await getAuth().deleteUser(uid);

    return res.json({
      success: true,
      message: "Account deleted successfully",
    });
  } catch (error) {
    console.error(
      "Delete current user error:",
      error,
    );

    return res.status(500).json({
      success: false,
      message: "Failed to delete account",
    });
  }
};