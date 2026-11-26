const { checkOpenSSH, checkPublicS3, checkAdminIAM, runRules } = require('./app/rules')

const badConfig = {
    securityGroups: [{
    GroupId: 'sg-0123abcd',
    
    ipPermissions: [{
        FromPort: 22,
        ToPort: 22,
        ipRanges: [{CidrIp: '0.0.0.0/0'}]


    
    
    
    }]

}]

}


const safeConfig = {
    securityGroups: [{
    GroupId: 'sg-safe1234',
    
    ipPermissions: [{
        FromPort: 22,
        ToPort: 22,
        ipRanges: [{CidrIp: '10.0.0.0/8'}]


    
    }]

}]

}

const badS3 = {
    Version: '2012-10-17',
    Statement: [{
        Effect: 'Allow',
        Principal: '*',
        Action: 's3:GetObject',
        Resource: 'arn:aws:s3:::my-bucket/*'
    }]
}

const safeS3 = {
    Version: '2012-10-17',
    Statement: [{
        Effect: 'Allow',
        Principal: {
            AWS: 'arn:aws:iam::123456789012:root'
        },
        Action: 's3:GetObject',
        Resource: 'arn:aws:s3:::my-bucket/*'
    }]
}

const badIAM = {
    Version: '2012-10-17',
    Statement: [{ Sid: 'AllowEverything', Effect: 'Allow', Action: '*', Resource: '*' }]

}

 const safeIAM = {
    Version: '2012-10-17',
    Statement: [{ Effect: 'Allow',  Action: 's3:GetObject', Resource: 'arn:aws:s3:::my-bucket/*' }]

}

console.log(runRules('security-group', badConfig))
console.log(runRules('security-group', safeConfig))
console.log(runRules('s3', badS3))
console.log(runRules('s3', safeS3))
console.log(runRules('iam', badIAM))
console.log(runRules('iam', safeIAM))