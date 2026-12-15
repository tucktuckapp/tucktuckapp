import { Timestamp } from "firebase-admin/firestore";
import { doc, collection, setDoc } from "firebase/firestore";
import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";

admin.initializeApp();

const db = getFirestore();

import * as logger from "firebase-functions/logger";

import {
  PendingRequirementRequestSchema,
  CreateRequirementRequestSchema,
  ChangeRequirementStatusRequestSchema,
  GetRequirementByIDRequestSchema,
  CancelRequirementRequestSchema,
} from "../schemas/RequirementSchema.js";
import { RequirementStatus } from "../shared/enums/RequirementStatus.js";

export const createRequirement = async (req, res) => {
  try {
    // TODO: 1. Validar Body
    const isValidate = await CreateRequirementRequestSchema.validate(req.body);
    const createdAt = Timestamp.now();

    if (isValidate.error) return res.status(400).send(isValidate.error.details);

    const request = req.body;
    const { email } = request;

    const position = {
      latitude: req.body.latitude,
      longitude: req.body.longitude,
    };

    // Quitar campos latitude and longitude
    delete request.latitude;
    delete request.longitude;

    //const documentRef = doc(collection(db, "requirements"));
    // const RequirementID = documentRef.id;

    // TODO: 2. Preparar estructura del requerimiento
    const requirementData = {
      ...request,
      position,
      created_at: createdAt,
      status: RequirementStatus.PENDING,
    };

    // TODO: 3. Validar que no existan transacciones pendientes
    const snapshot = await db
      .collection("requirements")
      .where("email", "==", email)
      .where("status", "in", [
        RequirementStatus.PENDING,
        RequirementStatus.CONFIRMED,
        RequirementStatus.ASSIGNED,
        RequirementStatus.ON_THE_WAY,
      ])
      .get();

    if (snapshot.docs.length > 0) {
      const requirement = {
        id: snapshot.docs[0].id,
        ...snapshot.docs[0].data(),
      };

      return res.status(200).send({
        ...requirement,
        createdAt: requirement.created_at.seconds,
      });
    }

    // TODO: 4. Guardar requerimiento en FirestoreDB
    const doc = await db.collection("requirements").add(requirementData);

    // TODO: 5. Responder RequirementID
    return res.status(201).send({
      id: doc.id,
      status: RequirementStatus.PENDING,
    });
  } catch (error) {
    logger.error("Error: ", error);

    return res.status(500).send({
      message: "Error interno del servidor.",
    });
  }
};

export const getPendingRequirement = async (req, res) => {
  try {
    // TODO: 1. Validar body request
    const isValidate = await PendingRequirementRequestSchema.validate(req.body);

    if (isValidate.error) return res.status(400).send(isValidate.error.details);

    const { email } = req.body;

    // TODO: 2. Validar que exista el usuario este registrado

    // TODO: 3. Consultar requerimientos
    const snapshot = await db
      .collection("requirements")
      .where("email", "==", email)
      .where("status", "in", [
        RequirementStatus.PENDING,
        RequirementStatus.CONFIRMED,
        RequirementStatus.ASSIGNED,
        RequirementStatus.ON_THE_WAY,
      ])
      .get();

    if (snapshot.docs.length > 0) {
      const requirement = {
        id: snapshot.docs[0].id,
        ...snapshot.docs[0].data(),
      };

      return res.status(200).send({
        ...requirement,
        createdAt: requirement.createdAt.seconds,
      });
    } else {
      return res.status(200).send({});
    }
  } catch (error) {
    logger.error("Error: ", error);

    return res.status(500).send({
      message: "Error interno del servidor.",
    });
  }
};

export const changeRequirementStatus = async (req, res) => {
  try {
    // TODO: 1. Validar body request
    const isValidate = await ChangeRequirementStatusRequestSchema.validate(
      req.body,
    );

    if (isValidate.error) {
      logger.error("Error schema: ", JSON.stringify(isValidate.error.details));
      return res.status(400).send({
        message: "No hemos podido actualizar el requerimiento.",
      });
    }

    const { id } = req.params;
    const { driverId, status } = req.body;
    const currentDate = Timestamp.now();
    let requirementData = {
      status,
    };

    switch (status) {
      case RequirementStatus.ASSIGNED:
        requirementData.assignment_date = currentDate;
        break;
      case RequirementStatus.ON_THE_WAY:
        requirementData.ontheway_date = currentDate;
        break;
      case RequirementStatus.FINALIZED:
        requirementData.end_date = currentDate;
        break;
    }

    /*
    if (status === RequirementStatus.FINALIZED) {
      requirementData.driver = null;
      await db.collection(`drivers/${driverId}/requirements`).doc(id).delete();
    } else {
      
    }
      */

    // Update driver requirement status
    await db
      .collection(`drivers/${driverId}/requirements`)
      .doc(id)
      .update({
        ...requirementData,
      });

    // TODO: 2. Actualizar requerimiento
    await db
      .collection("requirements")
      .doc(id)
      .update({
        ...requirementData,
      });

    return res.send({
      message: "Registro actualizado correctamente.",
    });
  } catch (error) {
    logger.error("Error: ", error);

    return res.status(500).send({
      message: "Error interno del servidor.",
    });
  }
};

export const cancelRequirement = async (req, res) => {
  try {
    // TODO: 1. Validar body request
    const isValidate = await CancelRequirementRequestSchema.validate(req.body);

    if (isValidate.error) {
      logger.error("Error schema: ", JSON.stringify(isValidate.error.details));
      return res.status(400).send({
        message: "No hemos podido actualizar el requerimiento.",
      });
    }

    const { id } = req.params;
    const { driverId } = req.body;

    // TODO: 2. Actualizar requerimiento
    await db.collection("requirements").doc(id).update({
      status: RequirementStatus.PENDING,
      cancel_date: Timestamp.now(),
    });

    // Delete driver requirement status
    await db.collection(`drivers/${driverId}/requirements`).doc(id).delete();

    return res.send({
      message: "Registro actualizado correctamente.",
    });
  } catch (error) {
    logger.error("Error: ", error);

    return res.status(500).send({
      message: "Error interno del servidor.",
    });
  }
};

export const getRequirementByID = async (req, res) => {
  try {
    // TODO: 1. Validar input params
    const isValidate = await GetRequirementByIDRequestSchema.validate(
      req.params,
    );

    if (isValidate.error) return res.status(400).send(isValidate.error.details);

    const { id } = req.params;

    // TODO: 2. Get requirement by id
    const docRef = db.collection("requirements").doc(id);

    const doc = await docRef.get();

    if (doc.exists) {
      const requirement = {
        id: doc.id,
        ...doc.data(),
      };

      return res.status(200).send({
        ...requirement,
        createdAt: requirement.createdAt.seconds,
      });
    } else {
      return res.status(400).send({
        message: "No existe el registro.",
      });
    }
  } catch (error) {
    logger.error("Error: ", error);

    return res.status(500).send({
      message: "Error interno del servidor.",
    });
  }
};
