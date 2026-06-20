import fs from 'fs';
import path from 'path';
import express from "express";
import session from "express-session";
import UserRepository from "../models/UserModel";
import CountryRepository from "../models/CountryModel";
import crypto from "crypto";
import mongoose from "mongoose";
import zlib from 'zlib';
import cache from "../config/cache";

//GLOBAL UTILITARIES-----------------------------------------------------------------------------------------------------
const writeLog = (message: string, type: 'Error' | 'Message') => {
  const logPath = path.join(__dirname, '..', 'logs');
  const currentTime = new Date().toISOString();
  const entry = `${type}: ${message} at ${currentTime}`;

  fs.appendFile(logPath, entry, (error) => {
    if(error) {
      console.error('Log cannot be writen');
    }
  });

}



//GLOBAL MIDDLEWARES------------------------------------------------------------------------------------------------------
declare module "express-session" {
  interface SessionData {
    userId: mongoose.Types.ObjectId;
  }
}

const validateSession = (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) => {
  if (req.session && req.session.userId) {
    const message = `User with id ${req.session.userId} is authenticated!`;
    writeLog(message, 'Message');
    return next();
  }
  const message = 'Unauthorized access attempt!';
  writeLog(message, 'Error');
  return res.status(401).json({ error: `${message}` });
};

const removeSession = (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) => {
  if (req.session && req.session.userId) {
    req.session.destroy((error) => {
      if (error) {
        const message = 'Cannot destroy session!';
        writeLog(message, 'Error');
        return res.status(500).json({ error: `${message}` });
      }
      res.clearCookie('connect.sid');
      const message = 'session removed successfully!';
      writeLog(message, 'Message');
      return res.status(200).json({ message: `${message}` });
    });
  }
  else {
    const message = 'No active session found';
    writeLog(message, 'Error');
    return res.status(400).json({ error: `${message}` });
  }
}

const compressData = (res: express.Response, data: any, statusCode: number = 200) => {
  const currentData = JSON.stringify(data);

  zlib.gzip(currentData, (error, buffer) => {
    if(error){
      const message = 'Data compression failed!';
      writeLog(message, 'Error');
      return res.status(500).json({ error: `${message}` });
    }
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Content-Type', 'application/json');
    return res.status(statusCode).send(buffer);
  })
}

//CONTROLLERS-----------------------------------------------------------------------------------------------------
class UserController {

  //Variables-------------------------------------------------------------------------------------------------------------
  userRepository = new UserRepository();
  private loginAttempts = new Map<
    string,
    { count: number; startTime: number }
  >();


  //Middlewares-----------------------------------------------------------------------------------------------------------
  // verifyLoginRate = (
  //   req: express.Request,
  //   res: express.Response,
  //   next: express.NextFunction,
  // ) => {
  //   const ip = req.ip || req.socket.remoteAddress || "unknown";
  //   const currentTime = Date.now();
  //   const attempt = this.loginAttempts.get(ip);

  //   if (!attempt) {
  //     this.loginAttempts.set(ip, { count: 1, startTime: currentTime });
  //     return next();
  //   }

  //   if (
  //     currentTime - attempt.startTime >
  //     Number(process.env.LOGIN_TIME_WINDOW)
  //   ) {
  //     this.loginAttempts.set(ip, { count: 1, startTime: currentTime });
  //     next();
  //   }
  //   attempt.count++;

  //   if (attempt.count > Number(process.env.LOGIN_MAX_ATTEMPTS)) {
  //     const message = 'too many login attempts!';
  //     writeLog(message, 'Error');
  //     return res.status(429).json({
  //       error: `${message}`,
  //     });
  //   }
  //   return next();
  // };

verifyLoginRate = (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) => {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const currentTime = Date.now();
  const attempt = this.loginAttempts.get(ip);

  if (!attempt) {
    this.loginAttempts.set(ip, { count: 1, startTime: currentTime });
    return next(); 
  }

  if (currentTime - attempt.startTime > Number(process.env.LOGIN_TIME_WINDOW)) {
    this.loginAttempts.set(ip, { count: 1, startTime: currentTime });
    return next(); 
  }

  attempt.count++;
  this.loginAttempts.set(ip, attempt);


  if (attempt.count > Number(process.env.LOGIN_MAX_ATTEMPTS)) {
    const message = 'too many login attempts!';
    writeLog(message, 'Error');
    return res.status(429).json(  {
      error: `${message}`,
    });
  }

  return next();
};

  login = async (req: express.Request, res: express.Response) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        const message: string = 'password and email are required!'
        console.log(message);
        writeLog(message, 'Error');

        return res
          .status(400)
          .json({ error: `${message}`});
      }

      const user = await this.userRepository.findByEmail(email);
      if (!user) {
        const message = 'wrong email or password!';
        console.log(message);
        writeLog(message, 'Error');
        return res.status(401).json({ error: `${message}`});
      }
      const validPassword = this.verifyPassword(password, user.password);
      if (!validPassword) {
        const message = 'wrong email or password!';
        console.log(message);
        writeLog(message, 'Error');
        return res.status(401).json({ error: `${message}` });
      }

      req.session.userId = user._id;
      const message = `User ${user.email} logged in successfully!`;
      writeLog(message, 'Message');
      const responseData = {
        message: "login sucessful!",
        user: { name: user.name, email: user.email },
      };
      return compressData(res, responseData, 200);
  
    } catch (error: unknown) {
      if (error instanceof Error) {
        const message = `Login error: ${error.message}`;
        writeLog(message, 'Error');
        return res.status(500).json({ message: error.message });
      }
    }
  };


  //Utilitaries-----------------------------------------------------------------------------------------------------------
  encryptPassword(password: string) {
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto
      .pbkdf2Sync(password, salt, 10000, 64, "sha512")
      .toString("hex");

    return `${salt}:${hash}`;
  }

  verifyPassword(password: string, storedHash: string) {
    const [salt, hash] = storedHash.split(":");
    if (!salt || !hash || storedHash.split(":").length !== 2) {
      const message = 'Invalid storedHash format';
      writeLog(message, 'Error');
      throw new Error(`${message}`);
    }
    const verifiedHash = crypto
      .pbkdf2Sync(password, salt, 10000, 64, "sha512")
      .toString("hex");

    return hash === verifiedHash;
  }


  //Database------------------------------------------------------------------------------------------------------------
  async create(req: express.Request, res: express.Response) {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        const message = 'name, email and password are required!';
        writeLog(message, 'Error');
        return res
          .status(400)
          .json({ error: `${message}` });
      }
      const hashPassword: string = this.encryptPassword(password);
      const user = await this.userRepository.create({
        name,
        email,
        password: hashPassword,
      });
      const message = `User ${user.email} created successfully!`;
      writeLog(message, 'Message');
      return compressData(res, user, 201);
    } catch (error: unknown) {
      if (error instanceof Error) {
        const message = 'Internal server error!';
        writeLog(message, 'Error');
        return res.status(500).json({ error: `${message}` });
      }
    }
  }

  async findById(req: express.Request, res: express.Response) {
    try {
      const user = await this.userRepository.findById(req.body.id);
      if (!user) {
        const message = 'User not found!';
        writeLog(message, 'Error');
        return res.status(404).json({ error: `${message}` });
      }
      const message = `User ${user.email} found!`;
      writeLog(message, 'Message');
      return compressData(res, user, 200);
    } catch (error: unknown) {
      if (error instanceof Error) {
        const message = 'Internal server error!';
        writeLog(message, 'Error');
        return res.status(500).json({ error: `${message}` });
      }
    }
  }

  async findByEmail(req: express.Request, res: express.Response) {
    try {
      const user = await this.userRepository.findByEmail(req.body.email);
      if (!user) {
        const message = 'User not found!';
        writeLog(message, 'Error');
        return res.status(404).json({ error: `${message}` });
      }
      const message = `User ${user.email} found!`;
      writeLog(message, 'Message');
      return compressData(res, user, 200);
    } catch (error: unknown) {
      if (error instanceof Error) {
        const message = `${error.message}`;
        writeLog(message, 'Error');
        return res.status(500).json({ error: `${message}` });
        };
      }
    }
}

class CountryController {
  countryRepository = new CountryRepository();

  async create(req: express.Request, res: express.Response) {
    try {
      const {
        name,
        capital,
        region,
        subregion,
        population,
        flag,
        language,
        currencies,
      } = req.body;

      if (
        !name ||
        !capital ||
        !region ||
        !subregion ||
        !population ||
        !flag ||
        !language ||
        !currencies
      ) {
        const message = 'name, capital, region, subregion, population, flag, language and currencies are required!';
        writeLog(message, 'Error');
        return res.status(400).json({
          error: `${message}`,
        });
      }
      const country = await this.countryRepository.create({
        name,
        capital,
        region,
        subregion,
        population,
        flag,
        language,
        currencies,
      });
      const message = `Country ${country.name} created successfully!`;
      writeLog(message, 'Message');
      return compressData(res, country, 201);
    } catch (error: unknown) {
      if (error instanceof Error) {
        const message = 'Internal server error!';
        writeLog(message, 'Error');
        return res.status(500).json({ error: `${message}` });
      }
    }
  }

  async findById(req: express.Request, res: express.Response) {
    try {
      const { id } = req.body;
      if (!id) {
        const message = 'id is required!';
        writeLog(message, 'Error');
        return res.status(400).json({ error: `${message}` });
      }

      const country = await this.countryRepository.findById(id);
      const message = `Country ${country!.name} found!`;
      writeLog(message, 'Message');
      return compressData(res, country, 200);
    } catch (error: unknown) {
      if (error instanceof Error) {
        const message = `${error.message}`;
        writeLog(message, 'Error');
        return res.status(500).json({ error: `${message}` });
      }
    }
  }

  async findByName(req: express.Request, res: express.Response) {
    try {
      const name = String(req.params.name);
      if (!name) {
        const message = 'name is required!';
        writeLog(message, 'Error');
        return res.status(400).json({ error: `${message}` });
      }

      const cachekey = `country_${String(name).toLowerCase()}`
      const cachedCountry = cache.get(cachekey);

      if (cachedCountry) {
        const message = `Country ${cachedCountry.name} found in cache!`;
        writeLog(message, 'Message');
        return compressData(res, cachedCountry, 200);
      }

      const country = await this.countryRepository.findByName(name);

      if(!country){
        const message = `Country ${name} not found.`;
        writeLog(message, 'Error');
        return res.status(404).json({ error: `${message}` });
      }
      cache.set(cachekey, country);

      const message = `Country ${country!.name} found!`;
      writeLog(message, 'Message');
      return compressData(res, country, 200);

    } catch (error: unknown) {
      if (error instanceof Error) {
        const message = `${error.message}`;
        writeLog(message, 'Error');
        return res.status(500).json({ error: `${message}` });
      }
    }
  }

  async updateById(req: express.Request, res: express.Response) {
    try {
      const { id,
            name,
            capital,
            region,
            subregion,
            population,
            flag,
            language,
            currencies,
          } = req.body;
      if (!id) {
        const message = 'id is required!';
        writeLog(message, 'Error');
        return res.status(400).json({ error: `${message}` });
      }
      const country = await this.countryRepository.updateById(id, {name, capital, region, subregion, population, flag, language, currencies});
      const message = `Country ${country!.name} updated successfully!`;
      writeLog(message, 'Message');
      return compressData(res, country, 200);
    } catch (error: unknown) {
      if (error instanceof Error) {
        const message = `${error.message}`;
        writeLog(message, 'Error');
        return res.status(500).json({ error: `${message}` });
      }
    }
  }

  // async updateByName(req: express.Request, res: express.Response) {
  //   try {
  //     const {
  //       name,
  //       capital,
  //       region,
  //       subregion,
  //       population,
  //       flag,
  //       language,
  //       currencies,
  //     } = req.params;

  //     if (!name || !capital || !region || !subregion || !population || !flag || !language || !currencies) {
  //       const message = 'name is required!';
  //       writeLog(message, 'Error');
  //       return res.status(400).json({ error: `${message}` });
  //     }

  //     const country = 
  //       await this.countryRepository.updateByName(String(name), 
  //       {
  //            name: String(name),
  //           capital: String(capital),
  //           region: String(region),
  //           subregion: String(subregion),
  //           population: Number(population),
  //           flag: String(flag),
  //           language: String(language),
  //           currencies: String(currencies)

  //         });


  //     const message = `Country ${country!.name} updated successfully!`;
  //     writeLog(message, 'Message');
  //     return compressData(res, country, 200);
  //   } catch (error: unknown) {
  //     if (error instanceof Error) {
  //       const message = `${error.message}`;
  //       writeLog(message, 'Error');
  //       return res.status(500).json({ error: `${message}` });
  //     }
  //   }
  // }

  async updateByName(req: express.Request, res: express.Response) {
    try {
      const { name } = req.params;
      const { capital, region, subregion, population, flag, language, currencies } = req.body;

      if (!name || !capital || !region || !subregion || !population || !flag || !language || !currencies) {
        const message = 'Todos os campos são obrigatórios!';
        writeLog(message, 'Error');
        return res.status(400).json({ error: `${message}` });
      }

      const country = await this.countryRepository.updateByName(String(name), {
        name: String(name),
        capital: String(capital),
        region: String(region),
        subregion: String(subregion),
        population: Number(population),
        flag: String(flag),
        language: String(language),
        currencies: String(currencies)
      });

      if (!country) {
        const message = `Country ${name} not found!`;
        writeLog(message, 'Error');
        return res.status(404).json({ error: `${message}` });
      }
          
      const message = `Country ${country.name} updated successfully!`;
      writeLog(message, 'Message');
      return compressData(res, country, 200);
    } catch (error: unknown) {
      if (error instanceof Error) {
        const message = `${error.message}`;
        writeLog(message, 'Error');
        return res.status(500).json({ error: `${message}` });
      }
    }
  }

  async deleteById(req: express.Request, res: express.Response) {
    try {
      const { id } = req.body;
      if (!id) {
        const message = 'id is required!';
        writeLog(message, 'Error');
        return res.status(400).json({ error: `${message}` });
      }
      const country = await this.countryRepository.deleteByid(id);
      const message = `Country ${country!.name} deleted successfully!`;
      writeLog(message, 'Message');
      return compressData(res, country, 200);
    } catch (error: unknown) {
      if (error instanceof Error) {
        const message = `${error.message}`;
        writeLog(message, 'Error');
        return res.status(500).json({ error: `${message}` });
      }
    }
  }

  async deleteByName(req: express.Request, res: express.Response) {
    try {
      const name  = String(req.params.name);
      if (!name) {
        const message = 'name is required!';
        writeLog(message, 'Error');
        return res.status(400).json({ error: `${message}` });
      }
      const country = await this.countryRepository.deleteByName(name);
      const message = `Country ${country!.name} deleted successfully!`;
      writeLog(message, 'Message');
      return compressData(res, country, 200);
    } catch (error: unknown) {
      if (error instanceof Error) {
        const message = `${error.message}`;
        writeLog(message, 'Error');
        return res.status(500).json({ error: `${message}` });
      }
    }
  }
}

const userController = new UserController();
const countryController = new CountryController();

const routes = express.Router();

//USER ROUTES-----------------------------------------------------------------------------------------
routes.post( "/user/login", userController.verifyLoginRate, userController.login.bind(userController),);
routes.post("/user/logout",validateSession, removeSession);
routes.get("/user/verify-session", validateSession, (req: express.Request, res: express.Response) => {
  return res.status(200).json({ isAuthenticated: true });
});

//COUNTRY ROUTES----------------------------------------------------------------------------------------
routes.get("/countries/:name", validateSession, countryController.findByName.bind(countryController));
routes.post("/countries", validateSession, countryController.create.bind(countryController));
routes.delete("/countries/:name", validateSession, countryController.deleteByName.bind(countryController));
routes.put("/countries/:name", validateSession, countryController.updateByName.bind(countryController));

export default routes;
