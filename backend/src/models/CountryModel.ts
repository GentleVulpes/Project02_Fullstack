import mongoose from 'mongoose';

//COUNTRY INTERFACE
interface Country {
    _id: mongoose.Types.ObjectId;
    name: string;
    capital: string;
    region: string;
    subregion: string;
    population: number;
    flag: string;
    language: string;
    currencies: string;
}

//COUNTRY SCHEMA
const countrySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
    },
    capital: {
        type: String,
        required: true,
    },
      region: {
        type: String,
        required: true,
    },
      subregion: {
        type: String,
        required: true,
    },
      population: {
        type: Number,
        required: true,
    },
    flag: {
        type: String,
        required: true,
    },
    language: {
        type: String,
        required: true,
    },
    currencies: {
        type: String,
        required: true,
    }
});




const countriesModel =  mongoose.model('countries', countrySchema);

//COUNTRY REPOSITORY
class CountryRepository {
    async create(country: Omit<Country, '_id'>) {
        const data = await countriesModel.create(country);
        return data;
    }

    async findById(id: Country['_id']) {
        return countriesModel.findById(id);
    }

    async findByName(name: Country['name']) {
        return countriesModel.findOne({name: name})
    }

    async deleteByid(id: Country['_id']) {
        return countriesModel.findByIdAndDelete(id);
    }

    async deleteByName(name: Country['name']) {
        return countriesModel.findOneAndDelete({name: name});
    }

    async updateById(id: Country['_id'], data: Partial<Country>) {
        return countriesModel.findByIdAndUpdate(id);
    }

    async updateByName(name: Country['name'], data: Partial<Country>) {
        return countriesModel.findOneAndUpdate({name: name}, data, {new: true});
    }
}

export default CountryRepository;