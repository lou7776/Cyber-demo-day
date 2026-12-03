function toList(value) {
  if (value === undefined) {
    return []
  }
  return Array.isArray(value) ? value : [value] 
}



function checkOpenSSH(config) {
  const findings = []

  for (const group of toList(config.securityGroups)) {
    for (const permission of toList(group.ipPermissions)) {
      const opensPort22 = permission.FromPort <= 22 && permission.ToPort >= 22
      const opensToWorld = toList(permission.ipRanges).some(range => range.CidrIp === '0.0.0.0/0')


if(opensPort22 && opensToWorld){

    findings.push({
        severity: 'high',
        resource: group.GroupId,
        title: 'SSH is open to the whole internet',
        description: 'Anyone in the world can try to log in to your servers over SSH. Hackers use bots to scan the internet for servers with open SSH ports. If they find your server, they can try to guess your password and gain access to your server.',
        fix: 'In the security group, change the SSH (port 22) source from 0.0.0.0/0 to your IP address or VPN.'

})

}
    }

  }

  return findings
}




function checkOpenRDP(config) {
  const findings = []

  for (const group of toList(config.SecurityGroups)) {
    for (const permission of toList(group.IpPermissions)) {
      const opensPort3389 = permission.FromPort <= 3389 && permission.ToPort >= 3389
      const opensToWorld = toList(permission.IpRanges).some(range => range.CidrIp === '0.0.0.0/0')

      
    
  


if(opensPort3389 && opensToWorld){

    findings.push({
        severity: 'high',
        resource: group.GroupId,
        title: 'RDP is open to the whole internet',
        description: 'Anyone in the world can try to log in to your servers over RDP. Hackers use bots to scan the internet for servers with open RDP ports. If they find your server, they can try to guess your password and gain access to your server.',
        fix: 'In the security group, change the RDP (port 3389) source from 0.0.0.0/0 to your IP address or VPN.'

})

}

    }

  }

  return findings
}



function checkPublicS3(config) {
    const findings = []
    for (const statement of config.Statement) {
    const isAllowed = statement.Effect === 'Allow' 
     const principal = statement.Principal
   const isPublic = principal === '*' || (principal && toList(principal.AWS).includes('*'))
        if (isAllowed && isPublic) {
            findings.push({
                severity: 'high',
                resource: toList(statement.Resource).join(', ') || 'bucket policy',
                title: 'S3 bucket is public',
                description: 'Your S3 bucket is publicly accessible, which could lead to data exposure.',
                fix: 'In the bucket policy, replace the "*" principal with the specific AWS accounts or roles that need access, and turn on S3 Block Public Access for the bucket.'
            })
        }
    }
    return findings
}


const badIAM = {
    Version: '2012-10-17',
    Statement: [{ Sid: 'AllowEverything', Effect: 'Allow', Action: '*', Resource: '*' }]

}

 const safeIAM = {
    Version: '2012-10-17',
    Statement: [{ Effect: 'Allow',  Action: 's3:GetObject', Resource: 'arn:aws:s3:::my-bucket/*' }]

}

function checkAdminIAM(config) {
    const findings = []
    for (const statement of config.Statement) {
        const isAllowed = statement.Effect === 'Allow'
        const isAnyAction = toList(statement.Action).includes('*')
         const isAnyResource = toList(statement.Resource).join(', ') || 'bucket policy'
        if (isAllowed && isAnyAction && isAnyResource) {
            findings.push({
                severity: 'critical',
                resource: statement.Sid || 'IAM policy statement',
                title: 'Policy gives full admin access to everything',
                description: 'Anyone with this policy can do anything in your AWS account, like deleting data or creating new users. If their login is stolen, the attacker gets everything too.',
                fix: 'List only the actions and resources this user or role actually needs, and remove the "*" wildcards.'
            })
        }
    }
    return findings

}
    
    function runRules(configType, config){
        if(configType === 'security-group'){
            return [...checkOpenSSH(config), ...checkOpenRDP(config)]
        } else if (configType === 's3'){
            return checkPublicS3(config)
        } else if (configType === 'iam'){
            return checkAdminIAM(config)
        } else {
            throw new Error('Unknown config type')
        }

    }








module.exports = { checkOpenSSH, checkOpenRDP, checkPublicS3, checkAdminIAM, runRules }



// {
//   "SecurityGroups": [{
//     "GroupId": "sg-demo1234",
//     "IpPermissions": [
//       { "FromPort": 22, "ToPort": 22, "IpRanges": [{ "CidrIp": "0.0.0.0/0" }] },
//       { "FromPort": 3389, "ToPort": 3389, "IpRanges": [{ "CidrIp": "0.0.0.0/0" }] }
//     ]
//   }]
// }



// {
//   "Version": "2012-10-17",
//   "Statement": [{
//     "Sid": "PublicReadGetObject",
//     "Effect": "Allow",
//     "Principal": "*",
//     "Action": "s3:GetObject",
//     "Resource": "arn:aws:s3:::company-reports/*"
//   }]
// }





// // no founding 

// {
//   "Version": "2012-10-17",
//   "Statement": [{
//     "Sid": "AccountOnly",
//     "Effect": "Allow",
//     "Principal": { "AWS": "arn:aws:iam::123456789012:root" },
//     "Action": "s3:GetObject",
//     "Resource": "arn:aws:s3:::company-reports/*"
//   }]
// }