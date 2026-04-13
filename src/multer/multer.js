

import { S3Client } from '@aws-sdk/client-s3'
import events from 'events'
import fs from 'fs'
import multer from 'multer'
import multerS3 from 'multer-s3'
import path from 'path'

events.EventEmitter.prototype._maxListeners = 40
let client, mul
let bucketName

export const configureS3Client = async () => {
	console.log('configureS3Client')

	try {
		const config = ''
		const accessKeyId = config?.s3Client?.accessKey || process.env.S3_ACCESS_KEY
		const accessKey = config?.s3Client?.secretKey || process.env.S3_SECRET_KEY
		const region = config?.s3Client?.region || process.env.S3_BUCKET_REGION
		bucketName = config?.s3Client?.name || process.env.S3_BUCKET_NAME
		client = new S3Client({
			region: region.trim(),
			forcePathStyle: true,
			credentials: {
				secretAccessKey: accessKey.trim(),
				accessKeyId: accessKeyId.trim(),
			},
		})

		console.log('S3 Client Configured')
	} catch (e) {
		setTimeout(configureS3Client, 4000)
		console.log('Error:', e.message)
		throw e
	}
}

export const getS3Client = () => {
	if (!client) throw new Error('S3 Client is not initialized')
	return client
}

export const getMulter = () => {
	console.log('multer')
	if (mul) return mul

	mul = multer({
		storage: multerS3({
			contentType: multerS3.AUTO_CONTENT_TYPE,
			bucket: bucketName.trim(),
			acl: 'public-read',
			s3: client,
			metadata: (_, file, cb) => {
				cb(null, { fieldname: file.fieldname.trim() })
			},
			key: (req, file, cb) => {
				const userId = req.headers.userid
				if (!userId) {
					cb({ error: 'userId Required' })
					return
				}
				const fileName = `${userId}/${file.originalname}`
				cb(null, fileName.trim())
			},
		}),
	})

	return mul
}

const storage = multer.diskStorage({
	destination: (req, _, cb) => {
		const directory = 'public/uploads'
		console.log(req.headers)

		const userId = req.headers.userid
		if (!userId) {
			return cb('userId is required')
		}
		const folderPath = path.join(directory, userId)
		if (!fs.existsSync(folderPath)) {
			fs.mkdirSync(folderPath, { recursive: true })
		}
		cb(null, folderPath)
	},
	filename: (_, file, cb) => {
		console.log(file);
		
		cb(null, file.originalname)
	},
})

export const uploadLocally = multer({ storage })
